import logging

import resend
from django.conf import settings
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.utils import timezone  # noqa: F401  (conservé pour compatibilité)
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken  # noqa: F401  (conservé pour compatibilité)

from .models import PasswordResetOTP
from .serializers import (
    ChangePasswordSerializer,
    GithubLoginSerializer,
    GoogleLoginSerializer,
    LoginSerializer,
    RegisterSerializer,
    RequestPasswordResetSerializer,
    ResetPasswordSerializer,
    TalentContactSerializer,
    TalentDirectorySerializer,
    UserSerializer,
    VerifyOTPSerializer,
)
from .tokens import blacklist_refresh, issue_tokens, revoke_all_refresh_tokens

logger = logging.getLogger(__name__)
User = get_user_model()

# Configuration Resend
resend.api_key = getattr(settings, "RESEND_API_KEY", None)


def get_tokens_for_user(user):
    """Génère une paire de tokens JWT (access et refresh) pour un utilisateur.

    Conservée pour compatibilité avec le code qui l'importe depuis ce module ;
    elle délègue à issue_tokens (accounts/tokens.py).
    """
    return issue_tokens(user)


class RegisterView(generics.CreateAPIView):
    """Inscription : renvoie directement les tokens JWT et le profil."""

    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # route publique : un token périmé ne doit pas la bloquer
    throttle_scope = "register"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                **issue_tokens(user),
                "user": UserSerializer(user, context={"request": request}).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(generics.GenericAPIView):
    """Connexion par email ou username : retourne les tokens JWT."""

    serializer_class = LoginSerializer  # sert à la documentation Swagger
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "login"

    def post(self, request):
        identifier = str(request.data.get("email") or request.data.get("username") or "").strip()
        password = request.data.get("password")

        if not identifier or not password:
            return Response(
                {"error": "Identifiants requis."}, status=status.HTTP_400_BAD_REQUEST
            )

        lookup = (
            {"email__iexact": identifier}
            if "@" in identifier
            else {"username": identifier}
        )
        user = User.objects.filter(**lookup).first()

        if user is None:
            # Hash factice : égalise le temps de réponse (anti-énumération de comptes).
            User().set_password(password)
        elif user.check_password(password) and user.is_active:
            return Response(
                {
                    **issue_tokens(user),
                    "user": UserSerializer(user, context={"request": request}).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"error": "Identifiants incorrects."},
            status=status.HTTP_400_BAD_REQUEST,
        )


class GoogleLoginView(generics.GenericAPIView):
    """Connexion / Inscription via Google.

    ATTENTION : vue factice, non utilisée. La vraie connexion Google est dans
    accounts/google_auth.py (c'est elle que urls.py importe).
    """
    serializer_class = GoogleLoginSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response({"message": "Endpoint Google"}, status=status.HTTP_200_OK)


class GithubLoginView(generics.GenericAPIView):
    """Connexion / Inscription via GitHub.

    ATTENTION : vue factice, non utilisée. La vraie connexion GitHub est dans
    accounts/github_auth.py (c'est elle que urls.py importe).
    """
    serializer_class = GithubLoginSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response({"message": "Endpoint GitHub"}, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """
    Déconnexion : révoque le refresh token envoyé dans le corps ({"refresh": "..."}).
    La révocation n'est effective que si 'rest_framework_simplejwt.token_blacklist'
    est dans INSTALLED_APPS ; sinon la route répond quand même avec succès.
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if not blacklist_refresh(request.data.get("refresh"), request.user):
            return Response(
                {"error": "Jeton de renouvellement invalide."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(
            {"message": "Déconnexion réussie."}, status=status.HTTP_200_OK
        )


class UserProfileView(generics.RetrieveUpdateDestroyAPIView):
    """Affichage, modification et suppression du compte utilisateur connecté."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user


class TalentDirectoryView(generics.ListAPIView):
    """Liste les comptes actifs avec uniquement leurs informations de profil publiques."""

    serializer_class = TalentDirectorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return User.objects.filter(
            is_active=True,
            talent_directory_consent=True,
        ).order_by("first_name", "last_name")


class TalentContactView(APIView):
    """Transmet un message à un membre sans révéler son adresse électronique."""

    permission_classes = [permissions.IsAuthenticated]
    throttle_scope = "talent_contact"

    def post(self, request, user_id):
        serializer = TalentContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        recipient = get_object_or_404(User, pk=user_id, is_active=True)
        if recipient.pk == request.user.pk:
            return Response(
                {"error": "Vous ne pouvez pas vous envoyer un message à vous-même."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not settings.RESEND_API_KEY:
            logger.error("Envoi de message talent impossible : RESEND_API_KEY non configurée.")
            return Response(
                {"error": "Le service d’envoi de messages est momentanément indisponible."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        sender_name = f"{request.user.first_name} {request.user.last_name}".strip()
        if not sender_name:
            sender_name = request.user.username

        try:
            resend.Emails.send({
                "from": settings.RESEND_FROM_EMAIL,
                "to": [recipient.email],
                "reply_to": request.user.email,
                "subject": f"La Cellule — {serializer.validated_data['subject']}",
                "text": (
                    f"Bonjour {recipient.first_name or recipient.username},\n\n"
                    f"{serializer.validated_data['message']}\n\n"
                    f"Message envoyé par {sender_name} via l’annuaire des talents de La Cellule.\n"
                    f"Vous pouvez répondre directement à cet e-mail pour contacter l’expéditeur."
                ),
            })
        except Exception:
            logger.exception("Échec de l'envoi d'un message depuis l’annuaire des talents.")
            return Response(
                {"error": "Impossible d’envoyer le message. Réessayez plus tard."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {"message": "Votre message a été envoyé."},
            status=status.HTTP_200_OK,
        )


class ChangePasswordView(generics.GenericAPIView):
    """Changement de mot de passe : révoque les autres sessions et renvoie une nouvelle paire de tokens."""

    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]
    throttle_scope = "password"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])

        # Toutes les anciennes sessions (refresh tokens) sont révoquées.
        revoke_all_refresh_tokens(user)

        return Response(
            {"message": "Mot de passe modifié.", **issue_tokens(user)},
            status=status.HTTP_200_OK,
        )


class RequestPasswordResetView(generics.GenericAPIView):
    """Étape 1 : envoie un code OTP par email via Resend."""

    serializer_class = RequestPasswordResetSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        generic_response = Response(
            {"message": "Si un compte existe avec cet email, un code a été envoyé."},
            status=status.HTTP_200_OK,
        )

        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            return generic_response

        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)

        code = PasswordResetOTP.generate_code()
        PasswordResetOTP.objects.create(user=user, code=code)

        try:
            resend.Emails.send({
                "from": settings.RESEND_FROM_EMAIL,
                "to": [email],
                "subject": "Code de réinitialisation – La Cellule Niger",
                "html": f"""
                    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
                        <h2 style="color: #1e40af;">Réinitialisation de mot de passe</h2>
                        <p>Bonjour {user.first_name or ''},</p>
                        <p>Voici votre code de vérification :</p>
                        <div style="background: #eff6ff; border: 2px solid #3b82f6; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
                            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e40af;">{code}</span>
                        </div>
                        <p style="color: #64748b; font-size: 14px;">Ce code est valable <strong>10 minutes</strong>.</p>
                        <p style="color: #64748b; font-size: 14px;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
                        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                        <p style="color: #94a3b8; font-size: 12px;">La Cellule Niger – Communauté Tech</p>
                    </div>
                """,
            })
        except Exception:
            logger.exception("Échec de l'envoi de l'email de réinitialisation (Resend)")
            return Response(
                {"error": "Impossible d'envoyer l'email. Réessayez plus tard."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return generic_response


class VerifyOTPView(generics.GenericAPIView):
    """Étape 2 : vérifie que le code OTP est correct."""

    serializer_class = VerifyOTPSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        code = serializer.validated_data["code"]

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response(
                {"error": "Code invalide ou expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp = (
            PasswordResetOTP.objects
            .filter(user=user, code=code, is_used=False)
            .order_by("-created_at")
            .first()
        )

        if not otp or not otp.is_valid():
            return Response(
                {"error": "Code invalide ou expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"message": "Code vérifié avec succès.", "valid": True},
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(generics.GenericAPIView):
    """Étape 3 : change le mot de passe avec le code OTP et révoque toutes les sessions."""

    serializer_class = ResetPasswordSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        code = serializer.validated_data["code"]
        new_password = serializer.validated_data["new_password"]

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response(
                {"error": "Code invalide ou expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp = (
            PasswordResetOTP.objects
            .filter(user=user, code=code, is_used=False)
            .order_by("-created_at")
            .first()
        )

        if not otp or not otp.is_valid():
            return Response(
                {"error": "Code invalide ou expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])

        otp.is_used = True
        otp.save(update_fields=["is_used"])

        # Mot de passe oublié = compte potentiellement compromis : on ferme toutes les sessions.
        revoke_all_refresh_tokens(user)

        return Response(
            {"message": "Mot de passe réinitialisé avec succès."},
            status=status.HTTP_200_OK,
        )
from django.contrib.auth import get_user_model
from django.conf import settings
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
import resend

from .models import PasswordResetOTP
from .serializers import (
    ChangePasswordSerializer,
    RegisterSerializer,
    UserSerializer,
    RequestPasswordResetSerializer,
    VerifyOTPSerializer,
    ResetPasswordSerializer,
)

User = get_user_model()

# Configuration Resend
resend.api_key = getattr(settings, "RESEND_API_KEY", None)

class RegisterView(generics.CreateAPIView):
  """Inscription d'un nouvel utilisateur (renvoie aussi le token : pas de login supplémentaire)."""

  serializer_class = RegisterSerializer
  permission_classes = [permissions.AllowAny]
  throttle_scope = "register"

  def create(self, request, *args, **kwargs):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            "token": token.key,
            "user": UserSerializer(user, context={"request": request}).data,
        },
        status=status.HTTP_201_CREATED,
    )


class LoginView(APIView):
  """Connexion par email ou username : une requête SQL, un seul hash."""

  permission_classes = [permissions.AllowAny]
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
      token, _ = Token.objects.get_or_create(user=user)
      return Response(
          {
              "token": token.key,
              "user": UserSerializer(user, context={"request": request}).data,
          },
          status=status.HTTP_200_OK,
      )

    return Response(
        {"error": "Identifiants incorrects."},
        status=status.HTTP_400_BAD_REQUEST,
    )


class LogoutView(APIView):
  """Déconnexion (suppression du token)."""

  permission_classes = [permissions.IsAuthenticated]

  def post(self, request):
    Token.objects.filter(user=request.user).delete()
    return Response(
        {"message": "Déconnexion réussie."}, status=status.HTTP_200_OK
    )


class UserProfileView(generics.RetrieveUpdateAPIView):
  """Affichage et modification du profil utilisateur (Settings)."""

  serializer_class = UserSerializer
  permission_classes = [permissions.IsAuthenticated]
  parser_classes = [JSONParser, MultiPartParser, FormParser]  # multipart pour l'avatar

  def get_object(self):
    return self.request.user


class ChangePasswordView(APIView):
  """Changement de mot de passe : exige l'ancien, renouvelle le token."""

  permission_classes = [permissions.IsAuthenticated]
  throttle_scope = "password"

  def post(self, request):
    serializer = ChangePasswordSerializer(
        data=request.data, context={"request": request}
    )
    serializer.is_valid(raise_exception=True)

    user = request.user
    user.set_password(serializer.validated_data["new_password"])
    user.save(update_fields=["password"])

    # Invalide l'ancien token (potentiellement volé) et en émet un nouveau.
    Token.objects.filter(user=user).delete()
    token = Token.objects.create(user=user)
    return Response(
        {"message": "Mot de passe modifié.", "token": token.key},
        status=status.HTTP_200_OK,
    )
    
class RequestPasswordResetView(APIView):
    """Étape 1 : envoie un code OTP par email via Resend."""

    permission_classes = [permissions.AllowAny]
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = RequestPasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        user = User.objects.filter(email__iexact=email).first()

        # Toujours renvoyer le même message (anti-énumération)
        if user is None:
            return Response(
                {"message": "Si un compte existe avec cet email, un code a été envoyé."},
                status=status.HTTP_200_OK,
            )

        # Invalide les anciens codes
        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)

        code = PasswordResetOTP.generate_code()
        PasswordResetOTP.objects.create(user=user, code=code)

        # Envoi via Resend
        try:
            resend.Emails.send({
                "from": settings.RESEND_FROM_EMAIL,  # ex: "La Cellule <noreply@ton-domaine.com>"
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
        except Exception as e:
            print(f"Erreur Resend: {e}")
            return Response(
                {"error": "Impossible d'envoyer l'email. Réessayez plus tard."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {"message": "Si un compte existe avec cet email, un code a été envoyé."},
            status=status.HTTP_200_OK,
        )


class VerifyOTPView(APIView):
    """Étape 2 : vérifie que le code OTP est correct."""

    permission_classes = [permissions.AllowAny]
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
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


class ResetPasswordView(APIView):
    """Étape 3 : change le mot de passe avec le code OTP."""

    permission_classes = [permissions.AllowAny]
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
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

        # Change le mot de passe
        user.set_password(new_password)
        user.save(update_fields=["password"])

        # Marque le code comme utilisé
        otp.is_used = True
        otp.save(update_fields=["is_used"])

        # Invalide tous les tokens existants
        Token.objects.filter(user=user).delete()

        return Response(
            {"message": "Mot de passe réinitialisé avec succès."},
            status=status.HTTP_200_OK,
        )
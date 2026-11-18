import logging

import resend
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response

from ..models import PasswordResetOTP
from ..serializers import (
    ChangePasswordSerializer,
    RequestPasswordResetSerializer,
    ResetPasswordSerializer,
    VerifyOTPSerializer,
)
from ..tokens import issue_tokens, revoke_all_refresh_tokens

logger = logging.getLogger(__name__)
User = get_user_model()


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
import logging

import resend
from django.conf import settings
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import TalentContactSerializer, TalentDirectorySerializer

logger = logging.getLogger(__name__)
User = get_user_model()


class TalentDirectoryView(generics.ListAPIView):
    """Liste les comptes actifs avec uniquement leurs informations de profil publiques."""

    serializer_class = TalentDirectorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return User.objects.filter(
            is_active=True,
            talent_directory_consent=True,
        ).order_by("first_name", "last_name", "pk")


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
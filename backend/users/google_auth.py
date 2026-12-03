import logging

import requests
from cachecontrol import CacheControl
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from google.auth.exceptions import TransportError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserSerializer
from .tokens import issue_tokens

User = get_user_model()
logger = logging.getLogger(__name__)

# Session HTTP avec cache : les certificats publics de Google ne sont
# téléchargés qu'une fois (et rafraîchis selon leurs en-têtes de cache).
_google_request = google_requests.Request(
    session=CacheControl(requests.session())
)


class GoogleLoginView(APIView):
  """Connexion / inscription via Google (ID token envoyé par le front)."""

  permission_classes = [permissions.AllowAny]
  authentication_classes = []  # route publique : un token périmé ne doit pas la bloquer
  throttle_scope = "google"

  def post(self, request):
    credential = request.data.get("credential")
    if not credential:
      return Response(
          {"error": "Jeton Google manquant."},
          status=status.HTTP_400_BAD_REQUEST,
      )
    if not settings.GOOGLE_CLIENT_ID:
      return Response(
          {"error": "La connexion Google n'est pas configurée sur le serveur."},
          status=status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    try:
      # Vérifie la signature, l'expiration et l'audience (notre Client ID).
      info = id_token.verify_oauth2_token(
          credential, _google_request, settings.GOOGLE_CLIENT_ID
      )
    # ---- CORRECTION : logger la cause réelle du rejet ----
    except ValueError as exc:
      logger.warning("Google ID token rejeté : %s", exc)
      return Response(
          {"error": "Jeton Google invalide."},
          status=status.HTTP_400_BAD_REQUEST,
      )
    # ------------------------------------------------------
    except TransportError:
      return Response(
          {"error": "Google est injoignable, réessayez."},
          status=status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    # Sans email vérifié, lier à un compte existant serait dangereux.
    if not info.get("email_verified"):
      return Response(
          {"error": "Email Google non vérifié."},
          status=status.HTTP_400_BAD_REQUEST,
      )

    email = info["email"].strip().lower()
    user = User.objects.filter(email__iexact=email).first()
    created = False

    if user is None:
      if not request.data.get("agree_terms"):
        return Response(
            {
                "error": "Vous devez accepter la charte pour créer un compte.",
                "code": "terms_required",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
      with transaction.atomic():
        user = User(
            username=email,
            email=email,
            first_name=info.get("given_name", ""),
            last_name=info.get("family_name", ""),
            agree_terms=True,
        )
        user.set_unusable_password()
        user.save()
      created = True
    elif not user.is_active:
      return Response(
          {"error": "Compte désactivé."}, status=status.HTTP_400_BAD_REQUEST
      )

    if not user.has_usable_password():
      return Response(
          {"password_setup_required": True, "created": created},
          status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
      )

    return Response(
        {
            **issue_tokens(user),
            "user": UserSerializer(user, context={"request": request}).data,
            "created": created,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


class GoogleSetPasswordView(APIView):
  """Définit le mot de passe de l'application après authentification Google."""

  permission_classes = [permissions.AllowAny]
  authentication_classes = []
  throttle_scope = "google"

  def post(self, request):
    credential = request.data.get("credential")
    new_password = request.data.get("new_password")
    if not credential or not isinstance(new_password, str):
      return Response(
          {"error": "Jeton Google et mot de passe requis."},
          status=status.HTTP_400_BAD_REQUEST,
      )
    if not settings.GOOGLE_CLIENT_ID:
      return Response(
          {"error": "La connexion Google n'est pas configurée sur le serveur."},
          status=status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    try:
      info = id_token.verify_oauth2_token(
          credential, _google_request, settings.GOOGLE_CLIENT_ID
      )
    except ValueError as exc:
      logger.warning("Google ID token rejeté lors de la création du mot de passe : %s", exc)
      return Response(
          {"error": "Jeton Google invalide."},
          status=status.HTTP_400_BAD_REQUEST,
      )
    except TransportError:
      return Response(
          {"error": "Google est injoignable, réessayez."},
          status=status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    if not info.get("email_verified"):
      return Response(
          {"error": "Email Google non vérifié."},
          status=status.HTTP_400_BAD_REQUEST,
      )

    with transaction.atomic():
      user = User.objects.select_for_update().filter(
          email__iexact=info["email"].strip()
      ).first()
      if user is None or not user.is_active:
        return Response(
            {"error": "Compte Google introuvable ou désactivé."},
            status=status.HTTP_400_BAD_REQUEST,
        )
      if user.has_usable_password():
        return Response(
            {"error": "Un mot de passe est déjà défini pour ce compte."},
            status=status.HTTP_400_BAD_REQUEST,
        )

      try:
        validate_password(new_password, user=user)
      except DjangoValidationError as exc:
        return Response(
            {"new_password": exc.messages},
            status=status.HTTP_400_BAD_REQUEST,
        )

      user.set_password(new_password)
      user.save(update_fields=["password"])

    return Response(
        {
            **issue_tokens(user),
            "user": UserSerializer(user, context={"request": request}).data,
        },
        status=status.HTTP_200_OK,
    )
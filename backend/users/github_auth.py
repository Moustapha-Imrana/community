import logging

import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserSerializer
from .tokens import issue_tokens

User = get_user_model()
logger = logging.getLogger(__name__)

GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token"
GITHUB_USER_URL = "https://api.github.com/user"
GITHUB_EMAILS_URL = "https://api.github.com/user/emails"
HTTP_TIMEOUT = 10  # secondes : ne jamais appeler un service externe sans timeout

# Une session réutilise la connexion TLS entre les appels : plus rapide.
_session = requests.Session()


def _error(message, http_status=status.HTTP_400_BAD_REQUEST, **extra):
  return Response({"error": message, **extra}, status=http_status)


class GithubLoginView(APIView):
  """Connexion / inscription via GitHub (flux OAuth avec code d'autorisation)."""

  permission_classes = [permissions.AllowAny]
  authentication_classes = []  # route publique : un token périmé ne doit pas la bloquer
  throttle_scope = "github"

  def post(self, request):
    code = request.data.get("code")
    if not code:
      return _error("Code GitHub manquant.")
    if not all(
        (
            settings.GITHUB_CLIENT_ID,
            settings.GITHUB_CLIENT_SECRET,
            settings.GITHUB_REDIRECT_URI,
        )
    ):
      return _error(
          "La connexion GitHub n'est pas configurée sur le serveur.",
          status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    try:
      # 1. Échange du code (usage unique) contre un access token GitHub.
      token_res = _session.post(
          GITHUB_TOKEN_URL,
          data={
              "client_id": settings.GITHUB_CLIENT_ID,
              "client_secret": settings.GITHUB_CLIENT_SECRET,
              "code": code,
              "redirect_uri": settings.GITHUB_REDIRECT_URI,
          },
          headers={"Accept": "application/json"},
          timeout=HTTP_TIMEOUT,
      )
      token_data = token_res.json()
      access_token = token_data.get("access_token")

      # ---- CORRECTION : remonter la vraie cause renvoyée par GitHub ----
      if not access_token:
        gh_error = token_data.get("error", "unknown")
        logger.warning(
            "GitHub OAuth : %s (%s)",
            gh_error,
            token_data.get("error_description", ""),
        )
        if gh_error == "bad_verification_code":
          return _error("Code GitHub invalide ou expiré. Relancez la connexion.")
        return _error(
            "Configuration GitHub incorrecte sur le serveur.",
            status.HTTP_502_BAD_GATEWAY,
            github_error=gh_error,
        )
      # ------------------------------------------------------------------

      # 2. Profil et emails de l'utilisateur.
      headers = {
          "Authorization": f"Bearer {access_token}",
          "Accept": "application/vnd.github+json",
      }
      profile = _session.get(GITHUB_USER_URL, headers=headers, timeout=HTTP_TIMEOUT).json()
      emails = _session.get(GITHUB_EMAILS_URL, headers=headers, timeout=HTTP_TIMEOUT).json()
    except (requests.RequestException, ValueError):
      return _error(
          "GitHub est injoignable, réessayez.",
          status.HTTP_503_SERVICE_UNAVAILABLE,
      )

    if not isinstance(emails, list):
      return _error("Impossible de lire l'email GitHub.")

    # Seul un email vérifié permet de lier un compte existant sans risque.
    verified = [e for e in emails if e.get("verified")]
    primary = next((e for e in verified if e.get("primary")), None)
    chosen = primary or (verified[0] if verified else None)
    if not chosen:
      return _error("Aucun email vérifié sur votre compte GitHub.")

    email = chosen["email"].strip().lower()
    user = User.objects.filter(email__iexact=email).first()
    created = False

    if user is None:
      if not request.data.get("agree_terms"):
        return _error(
            "Vous devez accepter la charte pour créer un compte.",
            code="terms_required",
        )
      full_name = (profile.get("name") or "").strip()
      first_name, _, last_name = full_name.partition(" ")
      with transaction.atomic():
        user = User(
            username=email,
            email=email,
            first_name=first_name,
            last_name=last_name,
            github_url=profile.get("html_url") or "",
            bio=profile.get("bio") or "",
            agree_terms=True,
        )
        user.set_unusable_password()
        user.save()
      created = True
    elif not user.is_active:
      return _error("Compte désactivé.")

    return Response(
        {
            **issue_tokens(user),
            "user": UserSerializer(user, context={"request": request}).data,
            "created": created,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )
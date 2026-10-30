from django.apps import apps
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

BLACKLIST_APP = "rest_framework_simplejwt.token_blacklist"


def issue_tokens(user):
    """Génère une paire access/refresh JWT pour l'utilisateur."""
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


def blacklist_refresh(raw_token, user):
    """
    Révoque un refresh token appartenant à `user`.

    Sans effet, et sans erreur, si l'app token_blacklist n'est pas installée,
    si le jeton est invalide ou s'il appartient à un autre utilisateur.
    Renvoie True seulement si le jeton a réellement été révoqué.
    """
    if not raw_token:
        return False
    try:
        token = RefreshToken(raw_token)
        if str(token.get("user_id")) != str(user.pk):
            return False
        token.blacklist()  # AttributeError si l'app blacklist n'est pas installée
        return True
    except (TokenError, AttributeError):
        return False


def revoke_all_refresh_tokens(user):
    """
    Révoque tous les refresh tokens encore actifs de l'utilisateur (toutes ses sessions).
    À appeler après un changement ou une réinitialisation de mot de passe.

    Sans effet si l'app token_blacklist n'est pas installée. Renvoie le nombre de jetons révoqués.
    Note : un access token déjà émis reste valable jusqu'à son expiration (durée de vie courte).
    """
    if not apps.is_installed(BLACKLIST_APP):
        return 0

    from rest_framework_simplejwt.token_blacklist.models import (
        BlacklistedToken,
        OutstandingToken,
    )

    revoked = 0
    for outstanding in OutstandingToken.objects.filter(user=user):
        _, created = BlacklistedToken.objects.get_or_create(token=outstanding)
        revoked += int(created)
    return revoked
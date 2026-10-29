from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken


def issue_tokens(user):
  """Génère une paire access/refresh JWT pour l'utilisateur."""
  refresh = RefreshToken.for_user(user)
  return {"access": str(refresh.access_token), "refresh": str(refresh)}


def blacklist_refresh(raw_token, user):
  """
  Révoque un refresh token appartenant à `user`.

  Sans effet, et sans erreur, si l'app 'rest_framework_simplejwt.token_blacklist'
  n'est pas installée, si le jeton est invalide ou s'il appartient à un autre utilisateur.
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
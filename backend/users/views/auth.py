from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import LoginSerializer, RegisterSerializer, UserSerializer
from ..tokens import blacklist_refresh, issue_tokens

User = get_user_model()


def get_tokens_for_user(user):
    """Génère une paire de tokens JWT (access et refresh) pour un utilisateur.

    Conservée pour compatibilité avec le code qui l'importe depuis ce module ;
    elle délègue à issue_tokens (users/tokens.py).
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
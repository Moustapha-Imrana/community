from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    ChangePasswordSerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()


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
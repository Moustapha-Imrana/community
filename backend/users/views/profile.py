from rest_framework import generics, permissions
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from ..serializers import UserSerializer


class UserProfileView(generics.RetrieveUpdateDestroyAPIView):
    """Affichage, modification et suppression du compte utilisateur connecté."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user
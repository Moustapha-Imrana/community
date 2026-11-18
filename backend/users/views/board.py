from django.core.cache import cache
from rest_framework import generics, permissions
from rest_framework.response import Response

from ..models import BoardMember
from ..serializers import BoardMemberSerializer

# Clé de cache du bureau public (invalidée par users/signals.py).
BOARD_CACHE_KEY = "public_board_members"
BOARD_CACHE_TTL = 60 * 15


class BoardMemberListView(generics.ListAPIView):
    """Bureau de l'association : route publique, mise en cache, sans donnée privée."""

    serializer_class = BoardMemberSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # route publique : un token périmé ne doit pas la bloquer
    pagination_class = None

    def get_queryset(self):
        return (
            BoardMember.objects
            .filter(is_visible=True, user__is_active=True)
            .select_related("user")
            # "user" doit figurer dans only() : Django refuse sinon select_related + only.
            .only(
                "id", "position", "mission", "order", "user",
                "user__first_name", "user__last_name",
                "user__username", "user__avatar",
            )
        )

    def list(self, request, *args, **kwargs):
        data = cache.get(BOARD_CACHE_KEY)
        if data is None:
            data = list(self.get_serializer(self.get_queryset(), many=True).data)
            cache.set(BOARD_CACHE_KEY, data, BOARD_CACHE_TTL)
        return Response(data)
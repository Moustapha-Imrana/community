from rest_framework import generics, permissions, status
from rest_framework.response import Response

from .models import MembershipRequest
from .serializers import MembershipRequestSerializer


class MembershipRequestCreateView(generics.CreateAPIView):
    queryset = MembershipRequest.objects.all()
    serializer_class = MembershipRequestSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "membership_request"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(
            {"message": "Votre demande d’adhésion a été envoyée pour examen."},
            status=status.HTTP_201_CREATED,
        )

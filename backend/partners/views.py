from rest_framework import generics, permissions

from .models import Partner
from .serializers import PartnerProposalSerializer, PartnerSerializer


class PartnerListView(generics.ListAPIView):
    """Liste les partenaires publiés, logo compris."""

    serializer_class = PartnerSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Partner.objects.filter(is_published=True)


class PartnerProposalCreateView(generics.CreateAPIView):
    """Enregistre une proposition de partenariat envoyée depuis le site."""

    serializer_class = PartnerProposalSerializer
    permission_classes = [permissions.AllowAny]
    throttle_scope = "partner_proposal"

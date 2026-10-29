from rest_framework import generics, permissions
from .models import CommunityEvent, EventRegistration
from .serializers import CommunityEventSerializer, EventRegistrationSerializer


class CommunityEventListView(generics.ListAPIView):
    """Liste tous les événements."""
    queryset = CommunityEvent.objects.all().order_by("date")
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.AllowAny]


class CommunityEventCreateView(generics.CreateAPIView):
    """Créer un nouvel événement (authentifié)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticated]


class CommunityEventDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Détail / modification / suppression d'un événement (PK = id_event)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = "id_event"


class EventRegistrationCreateView(generics.CreateAPIView):
    """Inscription à un événement (connecté ou invité)."""
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        registration = serializer.save(user=user)

        event = registration.event
        event.current_attendees += 1
        event.save(update_fields=["current_attendees"])


class MyEventRegistrationsListView(generics.ListAPIView):
    """Liste des inscriptions de l'utilisateur connecté (+ détails événement)."""
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            EventRegistration.objects.filter(user=self.request.user)
            .select_related("event")
            .order_by("-created_at")
        )
from rest_framework import generics, permissions
from .models import CommunityEvent
from .serializers import CommunityEventSerializer, EventRegistrationSerializer

class CommunityEventListView(generics.ListAPIView):
    """
    Liste tous les événements (Méthode GET pure, sans aucun paramètre de filtre dans Swagger).
    """
    queryset = CommunityEvent.objects.all().order_by('date')
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.AllowAny]


class CommunityEventCreateView(generics.CreateAPIView):
    """Créer un nouvel événement (Méthode POST - Réservé aux authentifiés)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticated]


class CommunityEventDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Récupérer, modifier ou supprimer un événement spécifique par son ID (UUID)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    

class EventRegistrationCreateView(generics.CreateAPIView):
    """Permet de s'inscrire à un événement (connecté ou invité)."""
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        # Associer l'utilisateur connecté s'il existe
        user = self.request.user if self.request.user.is_authenticated else None
        registration = serializer.save(user=user)

        # Incrémenter le nombre de participants actuels sur l'événement
        event = registration.event
        event.current_attendees += 1
        event.save(update_fields=["current_attendees"])
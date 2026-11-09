from time import sleep

from django.db import IntegrityError, OperationalError, transaction
from django.db.models import F
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from .models import CommunityEvent, EventRegistration
from .serializers import CommunityEventSerializer, EventRegistrationSerializer
from notifications.models import create_notification


class IsEventOwnerOrStaff(permissions.BasePermission):
    def has_object_permission(self, request, view, event):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user
            and (request.user.is_staff or event.created_by_id == request.user.pk)
        )


class CommunityEventListView(generics.ListAPIView):
    """Liste tous les événements."""
    queryset = CommunityEvent.objects.all().order_by("date", "id_event")
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.AllowAny]


class CommunityEventCreateView(generics.CreateAPIView):
    """Créer un nouvel événement (authentifié)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class CommunityEventDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Détail / modification / suppression d'un événement (PK = id_event)."""
    queryset = CommunityEvent.objects.all()
    serializer_class = CommunityEventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsEventOwnerOrStaff]
    lookup_field = "id_event"


class EventRegistrationCreateView(generics.CreateAPIView):
    """Inscription à un événement (connecté ou invité)."""
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        for attempt in range(5):
            serializer = self.get_serializer(data=request.data)
            try:
                serializer.is_valid(raise_exception=True)
            except OperationalError as error:
                if "locked" not in str(error).lower() or attempt == 4:
                    raise
                sleep(0.01 * (2**attempt))
            else:
                break

        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        event = serializer.validated_data["event"]
        for attempt in range(5):
            try:
                with transaction.atomic():
                    reserved = CommunityEvent.objects.filter(
                        pk=event.pk,
                        current_attendees__lt=F("max_attendees"),
                    ).update(current_attendees=F("current_attendees") + 1)
                    if not reserved:
                        raise ValidationError({"event": "Cet événement est complet."})
                    registration = serializer.save(user=user)
                break
            except OperationalError as error:
                if "locked" not in str(error).lower() or attempt == 4:
                    raise
                sleep(0.01 * (2**attempt))
            except IntegrityError as error:
                duplicate = EventRegistration.objects.filter(event_id=event.pk)
                if user is not None:
                    duplicate = duplicate.filter(user=user)
                else:
                    duplicate = duplicate.filter(
                        email__iexact=serializer.validated_data["email"]
                    )
                if duplicate.exists():
                    raise ValidationError(
                        "Vous êtes déjà inscrit à cet événement."
                    ) from error
                raise

        if user is not None:
            create_notification(
                user=user,
                title="Inscription confirmée",
                message=f"Votre inscription à « {registration.event.title} » a été enregistrée.",
                target_tab="events",
            )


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
from rest_framework import serializers
from .models import CommunityEvent, EventRegistration

class CommunityEventSerializer(serializers.ModelSerializer):
    """Sérialiseur pour la lecture et l'écriture des événements de la communauté."""

    class Meta:
        model = CommunityEvent
        fields = [
            "id_event",
            "title",
            "pole_id",
            "pole_name",
            "category",
            "summary",
            "description",
            "prerequisites",
            "materials_provided",
            "location",
            "city",
            "date",
            "time",
            "duration",
            "max_attendees",
            "current_attendees",
            "waiting_list_count",
            "is_online",
            "meeting_link",
            "is_featured",
        ]
        extra_kwargs = {
            "id_event": {"read_only": True},
            "current_attendees": {"read_only": True},
            "waiting_list_count": {"read_only": True},
        }

    def validate(self, attrs):
        max_attendees = attrs.get("max_attendees")
        if max_attendees is not None and max_attendees < 1:
            raise serializers.ValidationError(
                {"max_attendees": "La capacité doit être supérieure à zéro."}
            )
        return attrs

class EventRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventRegistration
        fields = ["id", "event", "name", "email", "phone", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate(self, attrs):
        event = attrs.get("event")
        email = attrs.get("email")

        # Vérifier si l'événement est complet
        if event.current_attendees >= event.max_attendees:
            raise serializers.ValidationError("Cet événement est complet.")

        # Vérifier si l'utilisateur est déjà inscrit
        if EventRegistration.objects.filter(event=event, email__iexact=email).exists():
            raise serializers.ValidationError("Vous êtes déjà inscrit à cet événement.")

        request = self.context.get("request")
        if (
            request
            and request.user.is_authenticated
            and EventRegistration.objects.filter(event=event, user=request.user).exists()
        ):
            raise serializers.ValidationError("Vous êtes déjà inscrit à cet événement.")

        return attrs
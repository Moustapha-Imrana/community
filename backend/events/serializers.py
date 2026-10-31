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
            "id_event": {"read_only": True}, # Empêche d'exiger l'ID lors de la création puisqu'il est généré automatiquement
        }

    def validate(self, attrs):
        # Validation personnalisée pour s'assurer que current_attendees ne dépasse pas max_attendees
        max_att = attrs.get("max_attendees")
        current_att = attrs.get("current_attendees", 0)
        
        if max_att is not None and current_att > max_att:
            raise serializers.ValidationError({
                "current_attendees": "Le nombre de participants actuels ne peut pas dépasser le maximum autorisé."
            })
            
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

        return attrs
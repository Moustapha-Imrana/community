import uuid
from django.db import models
from django.conf import settings

class CommunityEvent(models.Model):
    id_event = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_community_events",
    )
    title = models.CharField(max_length=255)
    pole_id = models.IntegerField()
    pole_name = models.CharField(max_length=255)
    category = models.CharField(max_length=50)
    summary = models.TextField()
    description = models.TextField()
    prerequisites = models.TextField(blank=True, null=True, help_text="Un prérequis par ligne")
    materials_provided = models.TextField(blank=True, null=True, help_text="Un élément par ligne")
    location = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    date = models.DateField(db_index=True)
    time = models.CharField(max_length=50)
    duration = models.CharField(max_length=50)
    max_attendees = models.IntegerField()
    current_attendees = models.IntegerField(default=0)
    waiting_list_count = models.IntegerField(default=0)
    is_online = models.BooleanField(default=False)
    meeting_link = models.URLField(blank=True, null=True)
    is_featured = models.BooleanField(default=False)

    def __str__(self):
        return self.title

class EventRegistration(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(
        CommunityEvent, 
        on_delete=models.CASCADE, 
        related_name="registrations"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name="event_registrations"
    )
    name = models.CharField(max_length=255, verbose_name="Nom complet")
    email = models.EmailField(verbose_name="Adresse email")
    phone = models.CharField(max_length=30, blank=True, verbose_name="Téléphone / WhatsApp")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date d'inscription")

    class Meta:
        ordering = ["-created_at"]
        unique_together = ["event", "email"]  # Évite les inscriptions en double avec le même email
        constraints = [
            models.UniqueConstraint(
                fields=["event", "user"],
                name="unique_event_registration_user",
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.event.title}"
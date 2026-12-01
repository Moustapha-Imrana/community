import uuid

from django.conf import settings
from django.db import models


class Notification(models.Model):
    TARGET_TABS = [
        ("events", "Événements"),
        ("forum", "Forum"),
        ("projects", "Projets"),
        ("trainings", "Formations"),
        ("news", "Actualités"),
        ("partners", "Partenaires"),
        ("poll", "Sondage"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=180)
    message = models.TextField()
    target_tab = models.CharField(max_length=30, choices=TARGET_TABS)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["user", "-created_at"],
                name="notification_user_recent_idx",
            ),
            models.Index(
                fields=["user", "is_read"],
                name="notification_user_read_idx",
            ),
        ]

    def __str__(self):
        return f"{self.title} — {self.user}"


def create_notification(*, user, title, message, target_tab):
    if user is None or not user.is_active:
        return None
    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        target_tab=target_tab,
    )

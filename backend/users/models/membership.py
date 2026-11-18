from django.db import models


class MembershipRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        APPROVED = "approved", "Approuvée"
        REJECTED = "rejected", "Refusée"

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    city = models.CharField(max_length=100)
    status_category = models.CharField(max_length=100)
    title = models.CharField(max_length=150, blank=True)
    skills = models.TextField(blank=True)
    availability = models.CharField(max_length=100)
    motivation = models.TextField(blank=True)
    talent_directory_consent = models.BooleanField(default=False)
    accepts_charter = models.BooleanField(default=False)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["status", "-created_at"],
                name="membership_status_time_idx",
            )
        ]

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.status})"
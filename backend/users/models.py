import secrets
import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
from datetime import timedelta

class User(AbstractUser):
  # Utilisation d'un UUID comme clé primaire
  id = models.UUIDField(
      primary_key=True,
      default=uuid.uuid4,
      editable=False,
      unique=True
  )

  # Email unique et obligatoire : indispensable pour le login par email.
  email = models.EmailField(
      unique=True,
      verbose_name="Adresse email",
      error_messages={"unique": "Un compte existe déjà avec cet email."},
  )

  # 1. Champs de base (provenant du formulaire d'inscription)
  title = models.CharField(
      max_length=150,
      default="Développeur Full Stack",
      verbose_name="Profil Technique",
  )
  city = models.CharField(
      max_length=100,
      blank=True,
      db_index=True,
      verbose_name="Ville de Résidence",
  )
  phone = models.CharField(
      max_length=30, blank=True, verbose_name="Téléphone / WhatsApp"
  )
  agree_terms = models.BooleanField(
      default=False, verbose_name="Accord Charte Éthique"
  )

  # 2. Champs additionnels (modifiables dans les Paramètres / Settings)
  bio = models.TextField(
      blank=True,
      verbose_name="Bio / À propos",
      help_text="Courte description de votre parcours ou de vos passions tech.",
  )
  github_url = models.URLField(blank=True, verbose_name="Lien GitHub")
  linkedin_url = models.URLField(blank=True, verbose_name="Lien LinkedIn")
  website = models.URLField(blank=True, verbose_name="Site Web ou Portfolio")
  skills = models.CharField(
      max_length=255,
      blank=True,
      verbose_name="Technologies maîtrisées (séparées par des virgules)",
      help_text="Ex: React, Django, Flutter, Docker",
  )
  avatar = models.ImageField(
      upload_to="avatars/",
      blank=True,
      null=True,
      verbose_name="Photo de profil",
  )
  is_mentor = models.BooleanField(
      default=False,
      db_index=True,
      verbose_name="Disponible pour être mentor",
      help_text="Indique si vous souhaitez accompagner d'autres membres.",
  )
  talent_directory_consent = models.BooleanField(
      default=False,
      db_index=True,
      verbose_name="Consentement à l'annuaire des talents",
      help_text="Autorise l'affichage du profil dans l'annuaire des talents.",
  )

  def save(self, *args, **kwargs):
    # Normalisation : évite les doublons "A@x.com" / "a@x.com".
    if self.email:
      self.email = self.email.strip().lower()
    super().save(*args, **kwargs)

  class Meta:
    indexes = [
        models.Index(
            fields=["is_active", "talent_directory_consent", "first_name", "last_name"],
            name="user_talent_directory_idx",
        )
    ]

  def __str__(self):
    full_name = f"{self.first_name} {self.last_name}".strip() or self.username
    return f"{full_name} ({self.email}) - {self.title}"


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


class PasswordResetOTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="password_otps")
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def is_valid(self):
        """Le code est valable 10 minutes et non utilisé."""
        return (
            not self.is_used
            and self.created_at >= timezone.now() - timedelta(minutes=10)
        )

    @staticmethod
    def generate_code():
        return f"{secrets.randbelow(10**6):06d}"
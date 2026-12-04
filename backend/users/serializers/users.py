from pathlib import Path

from django.contrib.auth import get_user_model
from PIL import Image, UnidentifiedImageError
from rest_framework import serializers

from .mixins import EmailValidationMixin

User = get_user_model()

PROFILE_FIELDS = [
    "username",
    "email",
    "first_name",
    "last_name",
    "title",
    "city",
    "phone",
    "agree_terms",
    "bio",
    "github_url",
    "linkedin_url",
    "website",
    "skills",
    "avatar",
    "is_mentor",
    "talent_directory_consent",
]


class UserSerializer(EmailValidationMixin, serializers.ModelSerializer):
    """Lecture et mise à jour du profil (aucun mot de passe ici)."""

    has_password = serializers.SerializerMethodField()

    def get_has_password(self, obj):
        return obj.has_usable_password()

    def update(self, instance, validated_data):
        previous_avatar = instance.avatar
        previous_avatar_name = previous_avatar.name if previous_avatar else None
        previous_avatar_storage = previous_avatar.storage if previous_avatar_name else None

        instance = super().update(instance, validated_data)

        current_avatar_name = instance.avatar.name if instance.avatar else None
        if previous_avatar_name and previous_avatar_name != current_avatar_name:
            previous_avatar_storage.delete(previous_avatar_name)
        return instance

    def validate_avatar(self, value):
        if value is None:
            return value
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError("L’avatar ne peut pas dépasser 2 Mo.")

        supported_types = {
            ".jpg": ("image/jpeg", "JPEG"),
            ".jpeg": ("image/jpeg", "JPEG"),
            ".png": ("image/png", "PNG"),
            ".webp": ("image/webp", "WEBP"),
        }
        extension = Path(value.name).suffix.lower()
        expected_type = supported_types.get(extension)
        if expected_type is None or expected_type[0] != getattr(value, "content_type", None):
            raise serializers.ValidationError(
                "L’extension et le type MIME de l’avatar doivent correspondre "
                "(JPEG, PNG ou WebP)."
            )
        try:
            with Image.open(value) as image:
                actual_format = image.format
                image.verify()
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
            raise serializers.ValidationError(
                "Le contenu de l’avatar n’est pas une image valide."
            ) from exc
        finally:
            value.seek(0)

        if actual_format != expected_type[1]:
            raise serializers.ValidationError(
                "Le format réel de l’avatar ne correspond pas à son extension "
                "et à son type MIME."
            )
        return value

    class Meta:
        model = User
        fields = [*PROFILE_FIELDS, "has_password"]
        read_only_fields = ["id", "agree_terms", "has_password"]


class TalentDirectorySerializer(serializers.ModelSerializer):
    """Informations visibles par les membres connectés dans l'annuaire."""

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "title",
            "city",
            "phone",
            "bio",
            "github_url",
            "linkedin_url",
            "website",
            "skills",
            "avatar",
            "is_mentor",
        ]
        read_only_fields = fields


class TalentContactSerializer(serializers.Serializer):
    subject = serializers.CharField(max_length=150, trim_whitespace=True)
    message = serializers.CharField(max_length=5000, trim_whitespace=True)

    def validate_subject(self, value):
        if "\r" in value or "\n" in value:
            raise serializers.ValidationError("L'objet ne peut pas contenir de saut de ligne.")
        return value
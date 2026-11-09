from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from PIL import Image, UnidentifiedImageError
from rest_framework import serializers
from pathlib import Path

from .models import MembershipRequest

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


class EmailValidationMixin:
    """Email normalisé en minuscules + unicité insensible à la casse."""

    def validate_email(self, value):
        value = value.strip().lower()
        qs = User.objects.filter(email__iexact=value)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Un compte existe déjà avec cet email.")
        return value


class UserSerializer(EmailValidationMixin, serializers.ModelSerializer):
    """Lecture et mise à jour du profil (aucun mot de passe ici)."""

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
        fields = PROFILE_FIELDS
        read_only_fields = ["id", "agree_terms"]


class TalentDirectorySerializer(serializers.ModelSerializer):
    """Informations publiques nécessaires à l'annuaire, sans données privées."""

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "title",
            "city",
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


class MembershipRequestSerializer(serializers.ModelSerializer):
    skills = serializers.CharField(allow_blank=True, max_length=500)
    motivation = serializers.CharField(allow_blank=True, max_length=5000)
    accepts_charter = serializers.BooleanField(write_only=True, required=True)

    class Meta:
        model = MembershipRequest
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "city",
            "status_category",
            "title",
            "skills",
            "availability",
            "motivation",
            "talent_directory_consent",
            "accepts_charter",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "created_at", "updated_at"]

    def validate_email(self, value):
        return value.strip().lower()

    def validate_accepts_charter(self, value):
        if not value:
            raise serializers.ValidationError("Vous devez accepter la charte.")
        return value


class RegisterSerializer(EmailValidationMixin, serializers.ModelSerializer):
    """Inscription : seul endroit où le mot de passe est accepté à la création."""

    password = serializers.CharField(
        write_only=True, style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "title",
            "city",
            "phone",
            "agree_terms",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "email": {"required": True},
            "username": {"required": False, "allow_blank": True},
            "first_name": {"required": True},
            "last_name": {"required": True},
        }

    def validate_username(self, value):
        if value and User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà pris.")
        return value

    def validate_agree_terms(self, value):
        if not value:
            raise serializers.ValidationError("Vous devez accepter la charte.")
        return value

    def validate(self, attrs):
        candidate = User(**{k: v for k, v in attrs.items() if k != "password"})
        try:
            validate_password(attrs["password"], user=candidate)
        except Exception as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data["username"] = validated_data.get("username") or validated_data["email"]
        return User.objects.create_user(password=password, **validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField(help_text="Email ou nom d'utilisateur")
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_old_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise serializers.ValidationError("Ancien mot de passe incorrect.")
        return value

    def validate_new_password(self, value):
        validate_password(value, user=self.context["request"].user)
        return value
    
class RequestPasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(min_length=6, max_length=6)

    def validate_email(self, value):
        return value.strip().lower()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(min_length=6, max_length=6)
    new_password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        return value.strip().lower()

    def validate_new_password(self, value):
        validate_password(value)
        return value

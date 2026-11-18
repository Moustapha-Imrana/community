from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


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
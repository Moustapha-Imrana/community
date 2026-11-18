from rest_framework import serializers

from ..models import MembershipRequest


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
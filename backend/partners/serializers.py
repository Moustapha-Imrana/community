from rest_framework import serializers

from .models import Partner, PartnerProposal


class PartnerSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="partner_type", read_only=True)
    supportedPoles = serializers.ListField(
        source="supported_poles",
        child=serializers.CharField(),
        read_only=True,
    )

    class Meta:
        model = Partner
        fields = [
            "id",
            "name",
            "type",
            "city",
            "logo",
            "description",
            "supportedPoles",
            "website",
            "status",
        ]
        read_only_fields = fields


class PartnerProposalSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerProposal
        fields = [
            "id",
            "organization",
            "partner_type",
            "city",
            "logo",
            "public_description",
            "website",
            "contact_name",
            "contact_email",
            "support_type",
            "details",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_logo(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Le logo ne doit pas dépasser 5 Mo.")
        return value

    def validate_organization(self, value):
        return value.strip()

    def validate_city(self, value):
        return value.strip()

    def validate_public_description(self, value):
        return value.strip()

    def validate_website(self, value):
        return value.strip()

    def validate_contact_name(self, value):
        return value.strip()

    def validate_contact_email(self, value):
        return value.strip().lower()

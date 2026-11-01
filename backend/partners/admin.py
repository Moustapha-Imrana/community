from django.contrib import admin, messages
from django.utils.html import format_html

from .models import Partner, PartnerProposal


@admin.register(Partner)
class PartnerAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "partner_type",
        "city",
        "status",
        "is_published",
        "display_order",
    )
    list_filter = ("partner_type", "status", "is_published")
    list_editable = ("is_published", "display_order")
    search_fields = ("name", "city", "description")
    readonly_fields = ("created_at",)
    ordering = ("display_order", "name")


@admin.register(PartnerProposal)
class PartnerProposalAdmin(admin.ModelAdmin):
    list_display = (
        "organization",
        "contact_name",
        "contact_email",
        "support_type",
        "status",
        "approved_partner",
        "created_at",
    )
    list_filter = ("status", "support_type", "created_at")
    search_fields = (
        "organization",
        "contact_name",
        "contact_email",
        "details",
        "public_description",
    )
    actions = ("approve_proposals", "reject_proposals")
    readonly_fields = (
        "id",
        "organization",
        "partner_type",
        "city",
        "logo_preview",
        "public_description",
        "website",
        "contact_name",
        "contact_email",
        "support_type",
        "details",
        "approved_partner",
        "status",
        "created_at",
    )

    @admin.display(description="Logo proposé")
    def logo_preview(self, obj):
        if not obj.logo:
            return "Aucun logo fourni"
        return format_html(
            '<img src="{}" alt="" style="max-height: 100px; max-width: 200px;" />',
            obj.logo.url,
        )

    @admin.action(description="Approuver et publier les propositions sélectionnées")
    def approve_proposals(self, request, queryset):
        approved = sum(proposal.approve() for proposal in queryset)
        self.message_user(
            request,
            f"{approved} proposition(s) approuvée(s) et publiée(s).",
            level=messages.SUCCESS,
        )

    @admin.action(description="Refuser les propositions sélectionnées")
    def reject_proposals(self, request, queryset):
        rejected = sum(proposal.reject() for proposal in queryset)
        self.message_user(
            request,
            f"{rejected} proposition(s) refusée(s).",
            level=messages.SUCCESS,
        )

from django.contrib import admin, messages
from django.utils.html import format_html

from notifications.admin_utils import (
    NotifyMembersOnSaveAdminMixin,
    notify_active_members,
)

from .models import Partner, PartnerProposal


@admin.register(Partner)
class PartnerAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    notification_target_tab = "partners"
    notification_section_label = "Partenaires"
    notification_title_prefix = "Nouveau partenaire"

    def is_notification_public(self, obj):
        return obj.is_published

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
        approved = 0
        for proposal in queryset:
            if proposal.approve():
                approved += 1
                notify_active_members(
                    title=f"Nouveau partenaire : {proposal.organization}"[:180],
                    message=(
                        f"Le partenaire « {proposal.organization} » est maintenant "
                        "disponible dans la rubrique Partenaires."
                    ),
                    target_tab="partners",
                )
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

from django.contrib import admin

from notifications.admin_utils import NotifyMembersOnSaveAdminMixin

from .models import CommunityEvent


@admin.register(CommunityEvent)
class CommunityEventAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    """Configuration de l'administration pour les événements de la communauté."""
    notification_target_tab = "events"
    notification_section_label = "Événements"
    notification_title_prefix = "Nouvel événement"

    list_display = (
        "title",
        "category",
        "city",
        "date",
        "max_attendees",
        "current_attendees",
        "is_featured",
        "is_online",
    )
    list_filter = (
        "category",
        "city",
        "is_online",
        "is_featured",
        "date",
    )
    search_fields = (
        "id_event",
        "title",
        "summary",
        "description",
        "location",
        "city",
        "pole_name",
    )
    ordering = ("date",)
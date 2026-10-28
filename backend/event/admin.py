from django.contrib import admin
from .models import CommunityEvent

@admin.register(CommunityEvent)
class CommunityEventAdmin(admin.ModelAdmin):
    """Configuration de l'administration pour les événements de la communauté."""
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
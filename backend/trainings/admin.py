from django.contrib import admin

from notifications.admin_utils import NotifyMembersOnSaveAdminMixin

from .models import TrainingPathStep, TrainingResource


@admin.register(TrainingResource)
class TrainingResourceAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    notification_target_tab = "trainings"
    notification_section_label = "Formations"
    notification_title_prefix = "Nouvelle ressource de formation"

    def is_notification_public(self, obj):
        return obj.is_published

    list_display = ("id", "title", "category", "level", "instructor", "is_published")
    list_filter = ("category", "level", "is_published")
    list_editable = ("is_published",)
    search_fields = ("id", "title", "summary", "content_markdown", "instructor", "tags")
    fieldsets = (
        ("Fiche", {"fields": ("id", "title", "category", "level", "summary", "tags")}),
        (
            "Contenu",
            {
                "fields": (
                    "content_markdown",
                    "duration_minutes",
                    "instructor",
                    "download_size_kb",
                )
            },
        ),
        ("Publication", {"fields": ("is_published",)}),
    )


@admin.register(TrainingPathStep)
class TrainingPathStepAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    notification_target_tab = "trainings"
    notification_section_label = "Formations"
    notification_title_prefix = "Nouvelle étape de formation"

    def is_notification_public(self, obj):
        return obj.is_published

    list_display = ("step_number", "title", "is_published")
    list_editable = ("is_published",)
    search_fields = ("title", "description", "tags")
    ordering = ("step_number",)

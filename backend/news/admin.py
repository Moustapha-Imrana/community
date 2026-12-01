from django.contrib import admin
from django.utils.html import format_html

from notifications.admin_utils import NotifyMembersOnSaveAdminMixin

from .models import NewsArticle


@admin.register(NewsArticle)
class NewsArticleAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    notification_target_tab = "news"
    notification_section_label = "Actualités"
    notification_title_prefix = "Nouvelle actualité"

    def is_notification_public(self, obj):
        return obj.is_published

    list_display = (
        "title",
        "category",
        "author",
        "published_at",
        "is_published",
    )
    list_filter = ("category", "is_published", "published_at")
    list_editable = ("is_published",)
    search_fields = ("title", "excerpt", "content", "author", "tags")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at", "cover_image_preview")
    fieldsets = (
        (
            "Article",
            {
                "fields": (
                    "title",
                    "slug",
                    "category",
                    "excerpt",
                    "content",
                    "cover_image",
                    "cover_image_preview",
                    "tags",
                )
            },
        ),
        (
            "Publication",
            {
                "fields": (
                    "author",
                    "author_role",
                    "reading_minutes",
                    "published_at",
                    "is_published",
                )
            },
        ),
        ("Suivi", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Aperçu de l’image")
    def cover_image_preview(self, obj):
        if not obj.cover_image:
            return "Aucune image"
        return format_html(
            '<img src="{}" alt="" style="max-height: 180px; max-width: 320px;" />',
            obj.cover_image.url,
        )

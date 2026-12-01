from django.contrib import admin

from notifications.admin_utils import NotifyMembersOnSaveAdminMixin

from .models import WorkshopPollOption, WorkshopPollVote, WorkshopTopicSuggestion


@admin.register(WorkshopPollOption)
class WorkshopPollOptionAdmin(NotifyMembersOnSaveAdminMixin, admin.ModelAdmin):
    notification_target_tab = "poll"
    notification_section_label = "Sondage"
    notification_title_prefix = "Nouvelle proposition de sondage"

    list_display = ("id", "title", "votes", "suggested_instructor")
    search_fields = ("title", "description", "suggested_instructor")


@admin.register(WorkshopPollVote)
class WorkshopPollVoteAdmin(admin.ModelAdmin):
    list_display = ("user", "option", "voted_at")
    list_select_related = ("user", "option")


@admin.register(WorkshopTopicSuggestion)
class WorkshopTopicSuggestionAdmin(admin.ModelAdmin):
    list_display = ("topic", "user", "created_at")
    list_select_related = ("user",)
    search_fields = ("topic", "user__email")

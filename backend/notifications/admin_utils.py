from django.contrib.auth import get_user_model

from .models import Notification


def notify_active_members(*, title, message, target_tab):
    user_model = get_user_model()
    Notification.objects.bulk_create(
        [
            Notification(
                user_id=user_id,
                title=title[:180],
                message=message,
                target_tab=target_tab,
            )
            for user_id in user_model.objects.filter(is_active=True).values_list(
                "pk", flat=True
            )
        ],
        batch_size=500,
    )


class NotifyMembersOnSaveAdminMixin:
    notification_target_tab = None
    notification_section_label = None
    notification_title_prefix = "Nouveauté"

    def is_notification_public(self, obj):
        return True

    def save_model(self, request, obj, form, change):
        was_public = False
        if change:
            previous = self.model._default_manager.filter(pk=obj.pk).first()
            was_public = previous is not None and self.is_notification_public(previous)

        super().save_model(request, obj, form, change)

        if was_public or not self.is_notification_public(obj):
            return

        notify_active_members(
            title=f"{self.notification_title_prefix} : {obj}",
            message=(
                f"« {obj} » est disponible dans la rubrique "
                f"{self.notification_section_label}."
            ),
            target_tab=self.notification_target_tab,
        )

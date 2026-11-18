from django.db import models

from .user import User


class BoardMember(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="board_membership"
    )
    position = models.CharField(max_length=150, verbose_name="Poste")
    mission = models.TextField(blank=True, verbose_name="Mission")
    order = models.PositiveSmallIntegerField(default=0, verbose_name="Ordre d'affichage")
    is_visible = models.BooleanField(default=True, verbose_name="Visible sur le site")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [
            models.Index(fields=["is_visible", "order"], name="board_visible_order_idx")
        ]

    def __str__(self):
        return f"{self.user} - {self.position}"
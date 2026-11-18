import secrets
from datetime import timedelta

from django.db import models
from django.utils import timezone

from .user import User


class PasswordResetOTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="password_otps")
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def is_valid(self):
        """Le code est valable 10 minutes et non utilisé."""
        return (
            not self.is_used
            and self.created_at >= timezone.now() - timedelta(minutes=10)
        )

    @staticmethod
    def generate_code():
        return f"{secrets.randbelow(10**6):06d}"
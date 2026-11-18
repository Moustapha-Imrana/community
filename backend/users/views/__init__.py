"""
Package views.

Tout est réexporté ici : les imports existants du type
`from .views import LoginView` continuent de fonctionner sans modifier urls.py.

`resend` doit rester importé ici : les tests patchent `users.views.resend.Emails.send`.
"""

import resend
from django.conf import settings
from django.utils import timezone  # noqa: F401  (conservé pour compatibilité)
from rest_framework_simplejwt.tokens import RefreshToken  # noqa: F401  (conservé pour compatibilité)

# Configuration Resend (une seule fois, partagée par password.py et talents.py).
resend.api_key = getattr(settings, "RESEND_API_KEY", None)

from .auth import LoginView, LogoutView, RegisterView, get_tokens_for_user
from .board import BOARD_CACHE_KEY, BOARD_CACHE_TTL, BoardMemberListView
from .password import (
    ChangePasswordView,
    RequestPasswordResetView,
    ResetPasswordView,
    VerifyOTPView,
)
from .profile import UserProfileView
from .talents import TalentContactView, TalentDirectoryView

__all__ = [
    "BOARD_CACHE_KEY",
    "BOARD_CACHE_TTL",
    "BoardMemberListView",
    "ChangePasswordView",
    "LoginView",
    "LogoutView",
    "RegisterView",
    "RequestPasswordResetView",
    "ResetPasswordView",
    "TalentContactView",
    "TalentDirectoryView",
    "UserProfileView",
    "VerifyOTPView",
    "get_tokens_for_user",
    "resend",
]
"""
Package serializers.

Tout est réexporté ici : les imports existants du type
`from .serializers import UserSerializer` continuent de fonctionner
sans aucune modification dans views.py, github_auth.py, google_auth.py ou les tests.
"""

from .auth import (
    ChangePasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    RequestPasswordResetSerializer,
    ResetPasswordSerializer,
    VerifyOTPSerializer,
)
from .board import BoardMemberSerializer
from .membership import MembershipRequestSerializer
from .mixins import EmailValidationMixin
from .users import (
    PROFILE_FIELDS,
    TalentContactSerializer,
    TalentDirectorySerializer,
    UserSerializer,
)

__all__ = [
    "PROFILE_FIELDS",
    "BoardMemberSerializer",
    "ChangePasswordSerializer",
    "EmailValidationMixin",
    "LoginSerializer",
    "MembershipRequestSerializer",
    "RegisterSerializer",
    "RequestPasswordResetSerializer",
    "ResetPasswordSerializer",
    "TalentContactSerializer",
    "TalentDirectorySerializer",
    "UserSerializer",
    "VerifyOTPSerializer",
]
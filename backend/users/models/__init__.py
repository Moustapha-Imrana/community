"""
Package models.

Django ne découvre un modèle que s'il est importé ici : chaque modèle doit donc
être réexporté. Les imports existants (`from .models import User`) continuent
de fonctionner sans modification.
"""

from .board import BoardMember
from .membership import MembershipRequest
from .password_reset import PasswordResetOTP
from .user import User

__all__ = [
    "BoardMember",
    "MembershipRequest",
    "PasswordResetOTP",
    "User",
]
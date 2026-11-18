from django.apps import AppConfig


class UsersConfig(AppConfig):
  default_auto_field = "django.db.models.BigAutoField"
  name = "users"
  label = "accounts"
  verbose_name = "Accounts"

  def ready(self):
    # Enregistre les signals (invalidation du cache du bureau).
    from . import signals  # noqa: F401
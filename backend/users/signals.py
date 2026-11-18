from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import BoardMember, User

BOARD_CACHE_KEY = "public_board_members"  # même valeur que dans views.py

# Mises à jour techniques qui ne changent rien à l'affichage du bureau.
_IGNORED_UPDATE_FIELDS = {"last_login", "password"}


@receiver([post_save, post_delete], sender=BoardMember)
def clear_board_cache_on_board_change(**kwargs):
    cache.delete(BOARD_CACHE_KEY)


@receiver(post_save, sender=User)
def clear_board_cache_on_user_change(instance, update_fields=None, **kwargs):
    # Évite une requête SQL à chaque connexion ou changement de mot de passe.
    if update_fields and set(update_fields) <= _IGNORED_UPDATE_FIELDS:
        return
    if BoardMember.objects.filter(user=instance).exists():
        cache.delete(BOARD_CACHE_KEY)
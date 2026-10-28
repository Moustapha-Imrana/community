from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin

User = get_user_model()

admin.site.site_header = "La Cellule Administration"
admin.site.site_title = "La Cellule"
admin.site.index_title = "Administration de La Cellule"

@admin.register(User)
class CustomUserAdmin(UserAdmin):
  list_display = (
      "username",
      "email",
      "first_name",
      "last_name",
      "title",
      "city",
      "is_staff",
      "is_mentor",
  )
  # "title" retiré : texte libre = un filtre par valeur distincte, inutilisable.
  list_filter = ("is_mentor", "is_staff", "is_active", "city")
  search_fields = ("username", "email", "first_name", "last_name", "phone")
  ordering = ("-date_joined",)
  list_per_page = 50

  fieldsets = UserAdmin.fieldsets + (
      (
          "Informations Communauté & Sahel",
          {
              "fields": (
                  "title",
                  "city",
                  "phone",
                  "agree_terms",
                  "is_mentor",
                  "skills",
              )
          },
      ),
      (
          "Profil & Réseaux (Paramètres)",
          {"fields": ("bio", "github_url", "linkedin_url", "website", "avatar")},
      ),
  )

  add_fieldsets = UserAdmin.add_fieldsets + (
      (
          "Informations complémentaires",
          {"fields": ("email", "first_name", "last_name", "title", "city")},
      ),
  )
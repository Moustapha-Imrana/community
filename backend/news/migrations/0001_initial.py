import uuid

from django.db import migrations, models
import django.utils.timezone


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="NewsArticle",
            fields=[
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                ("title", models.CharField(max_length=255)),
                ("slug", models.SlugField(max_length=255, unique=True)),
                ("excerpt", models.TextField()),
                ("content", models.TextField()),
                ("author", models.CharField(max_length=255)),
                ("author_role", models.CharField(blank=True, max_length=255)),
                (
                    "published_at",
                    models.DateTimeField(default=django.utils.timezone.now),
                ),
                ("reading_minutes", models.PositiveSmallIntegerField(default=1)),
                (
                    "category",
                    models.CharField(
                        choices=[
                            ("Annonce", "Annonce"),
                            ("Compte-rendu", "Compte-rendu"),
                            ("Portrait", "Portrait"),
                            ("Tutoriel", "Tutoriel"),
                        ],
                        max_length=20,
                    ),
                ),
                ("tags", models.JSONField(blank=True, default=list)),
                (
                    "cover_image",
                    models.ImageField(
                        blank=True,
                        null=True,
                        upload_to="news/covers/",
                    ),
                ),
                ("is_published", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "actualité",
                "verbose_name_plural": "actualités",
                "ordering": ["-published_at", "title"],
            },
        ),
    ]

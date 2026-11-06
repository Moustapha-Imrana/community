import uuid

from django.db import models
from django.utils import timezone


class NewsArticle(models.Model):
    class Category(models.TextChoices):
        ANNOUNCEMENT = "Annonce", "Annonce"
        REPORT = "Compte-rendu", "Compte-rendu"
        PROFILE = "Portrait", "Portrait"
        TUTORIAL = "Tutoriel", "Tutoriel"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    excerpt = models.TextField()
    content = models.TextField()
    author = models.CharField(max_length=255)
    author_role = models.CharField(max_length=255, blank=True)
    published_at = models.DateTimeField(default=timezone.now, db_index=True)
    reading_minutes = models.PositiveSmallIntegerField(default=1)
    category = models.CharField(max_length=20, choices=Category.choices)
    tags = models.JSONField(default=list, blank=True)
    cover_image = models.ImageField(
        upload_to="news/covers/",
        blank=True,
        null=True,
    )
    is_published = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-published_at", "title"]
        verbose_name = "actualité"
        verbose_name_plural = "actualités"

    def __str__(self):
        return self.title

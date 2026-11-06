from django.db import models


class TrainingResource(models.Model):
    class Category(models.TextChoices):
        LINUX = "linux", "Linux"
        GIT = "git", "Git"
        WEB = "web", "Web"
        PYTHON = "python", "Python"
        DEVOPS = "devops", "DevOps"
        MOBILE = "mobile", "Mobile"

    class Level(models.TextChoices):
        BEGINNER = "Débutant", "Débutant"
        INTERMEDIATE = "Intermédiaire", "Intermédiaire"
        ADVANCED = "Avancé", "Avancé"

    id = models.CharField(max_length=50, primary_key=True)
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=20, choices=Category.choices)
    level = models.CharField(max_length=20, choices=Level.choices)
    summary = models.TextField()
    content_markdown = models.TextField()
    duration_minutes = models.PositiveSmallIntegerField()
    instructor = models.CharField(max_length=255)
    download_size_kb = models.PositiveSmallIntegerField()
    tags = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["title"]
        indexes = [
            models.Index(
                fields=["is_published", "title"],
                name="training_public_title_idx",
            )
        ]
        verbose_name = "support de formation"
        verbose_name_plural = "supports de formation"

    def __str__(self):
        return self.title


class TrainingPathStep(models.Model):
    step_number = models.PositiveSmallIntegerField(unique=True)
    title = models.CharField(max_length=255)
    description = models.TextField()
    tags = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["step_number"]
        indexes = [
            models.Index(
                fields=["is_published", "step_number"],
                name="path_public_step_idx",
            )
        ]
        verbose_name = "étape du parcours débutant"
        verbose_name_plural = "étapes du parcours débutant"

    def __str__(self):
        return f"{self.step_number}. {self.title}"

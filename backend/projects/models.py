import uuid
from django.conf import settings
from django.db import models

class CommunityProject(models.Model):
    # Utilisation d'un UUID comme clé primaire
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        unique=True
    )
    
    # Relation avec l'utilisateur qui a créé le projet
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
        verbose_name="Créateur du projet"
    )

    title = models.CharField(max_length=255, verbose_name="Titre")
    slug = models.SlugField(unique=True, max_length=255, verbose_name="Slug")
    tagline = models.CharField(max_length=255, verbose_name="Slogan")
    description = models.TextField(verbose_name="Description détaillée")
    
    # Catégorie et Statut
    category = models.CharField(max_length=100, db_index=True, verbose_name="Catégorie") # ex: OpenSource, AgriTech, Santé
    status = models.CharField(max_length=50, db_index=True, verbose_name="Statut") # ex: En cours, Prototype, Idée
    
    # Liens web
    githubUrl = models.URLField(blank=True, null=True, verbose_name="Lien GitHub")
    demoUrl = models.URLField(blank=True, null=True, verbose_name="Lien de Démonstration")
    
    # Listes stockées sous forme de JSON (techStack, leads, seekingSkills)
    techStack = models.JSONField(default=list, verbose_name="Pile technique")
    leads = models.JSONField(default=list, verbose_name="Porteurs / Leads du projet")
    seekingSkills = models.JSONField(default=list, verbose_name="Compétences recherchées")
    
    # Métriques et indicateurs
    contributorsCount = models.PositiveIntegerField(default=1, verbose_name="Nombre de contributeurs")
    needsContributors = models.BooleanField(
        default=True,
        db_index=True,
        verbose_name="Besoin de contributeurs",
    )
    
    # Suivi temporel
    created_at = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        verbose_name="Date de création",
    )
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")

    class Meta:
        verbose_name = "Projet communautaire"
        verbose_name_plural = "Projets communautaires"
        ordering = ['-created_at']

    def __str__(self):
        return self.title
    
    
class ProjectContribution(models.Model):
    STATUS_CHOICES = (
        ('pending', 'En attente'),
        ('accepted', 'Accepté'),
        ('rejected', 'Refusé'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey('CommunityProject', on_delete=models.CASCADE, related_name='contributions')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='project_contributions')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    message = models.TextField(blank=True, help_text="Message du candidat précisant ses motivations ou compétences")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        unique_together = ('project', 'user') # Un utilisateur ne postule qu'une seule fois par projet

    def __str__(self):
        return f"{self.user.username} -> {self.project.title} ({self.status})"
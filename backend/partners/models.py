import uuid

from django.db import models
from django.db import transaction


class Partner(models.Model):
    class PartnerType(models.TextChoices):
        COMPANY = "Entreprise", "Entreprise"
        UNIVERSITY = "Université / École", "Université / École"
        INSTITUTION = "Institution", "Institution"
        COWORKING = "Espace Coworking", "Espace Coworking"

    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmé"
        IN_DISCUSSION = "in_discussion", "En discussion"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    partner_type = models.CharField(max_length=50, choices=PartnerType.choices)
    city = models.CharField(max_length=100, blank=True)
    logo = models.ImageField(upload_to="partners/logos/", blank=True, null=True)
    description = models.TextField()
    supported_poles = models.JSONField(default=list, blank=True)
    website = models.URLField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CONFIRMED,
    )
    is_published = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "name"]
        indexes = [
            models.Index(
                fields=["is_published", "display_order", "name"],
                name="partner_public_order_idx",
            )
        ]

    def __str__(self):
        return self.name


class PartnerProposal(models.Model):
    class SupportType(models.TextChoices):
        VENUE = (
            "Mise à disposition de salle ou connexion",
            "Mise à disposition de salle ou connexion",
        )
        EQUIPMENT = (
            "Dotation matériel ou carburant groupe",
            "Dotation matériel ou carburant groupe",
        )
        HACKATHON = (
            "Sponsoring de prix Hackathon 48h",
            "Sponsoring de prix Hackathon 48h",
        )
        WORKSHOPS = (
            "Animation d’ateliers techniques",
            "Animation d’ateliers techniques",
        )
        OTHER = ("Autre forme de mécénat", "Autre forme de mécénat")

    class Status(models.TextChoices):
        PENDING = "pending", "À traiter"
        APPROVED = "approved", "Approuvé"
        REJECTED = "rejected", "Refusé"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.CharField(max_length=255)
    partner_type = models.CharField(
        max_length=50,
        choices=Partner.PartnerType.choices,
    )
    city = models.CharField(max_length=100, blank=True)
    logo = models.ImageField(upload_to="partners/logos/", blank=True, null=True)
    public_description = models.TextField()
    website = models.URLField(blank=True)
    contact_name = models.CharField(max_length=255)
    contact_email = models.EmailField()
    support_type = models.CharField(max_length=100, choices=SupportType.choices)
    details = models.TextField(blank=True)
    approved_partner = models.OneToOneField(
        Partner,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="source_proposal",
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "proposition de partenariat"
        verbose_name_plural = "propositions de partenariat"

    def __str__(self):
        return f"{self.organization} — {self.get_support_type_display()}"

    @transaction.atomic
    def approve(self):
        proposal = type(self).objects.select_for_update().get(pk=self.pk)
        if proposal.status != self.Status.PENDING:
            return False

        partner = Partner.objects.create(
            name=proposal.organization,
            partner_type=proposal.partner_type,
            city=proposal.city,
            logo=proposal.logo.name if proposal.logo else None,
            description=proposal.public_description,
            website=proposal.website,
            status=Partner.Status.CONFIRMED,
            is_published=True,
        )
        proposal.status = self.Status.APPROVED
        proposal.approved_partner = partner
        proposal.save(update_fields=["status", "approved_partner"])
        self.status = proposal.status
        self.approved_partner = partner
        return True

    @transaction.atomic
    def reject(self):
        proposal = type(self).objects.select_for_update().get(pk=self.pk)
        if proposal.status != self.Status.PENDING:
            return False

        proposal.status = self.Status.REJECTED
        proposal.save(update_fields=["status"])
        self.status = proposal.status
        return True

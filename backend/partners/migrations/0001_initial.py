import uuid

from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Partner",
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
                ("name", models.CharField(max_length=255)),
                (
                    "partner_type",
                    models.CharField(
                        choices=[
                            ("Entreprise", "Entreprise"),
                            ("Université / École", "Université / École"),
                            ("Institution", "Institution"),
                            ("Espace Coworking", "Espace Coworking"),
                        ],
                        max_length=50,
                    ),
                ),
                ("city", models.CharField(blank=True, max_length=100)),
                (
                    "logo",
                    models.ImageField(
                        blank=True,
                        null=True,
                        upload_to="partners/logos/",
                    ),
                ),
                ("description", models.TextField()),
                ("supported_poles", models.JSONField(blank=True, default=list)),
                ("website", models.URLField(blank=True)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("confirmed", "Confirmé"),
                            ("in_discussion", "En discussion"),
                        ],
                        default="confirmed",
                        max_length=20,
                    ),
                ),
                ("is_published", models.BooleanField(default=False)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={"ordering": ["display_order", "name"]},
        ),
        migrations.CreateModel(
            name="PartnerProposal",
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
                ("organization", models.CharField(max_length=255)),
                ("contact_name", models.CharField(max_length=255)),
                ("contact_email", models.EmailField(max_length=254)),
                (
                    "support_type",
                    models.CharField(
                        choices=[
                            (
                                "Mise à disposition de salle ou connexion",
                                "Mise à disposition de salle ou connexion",
                            ),
                            (
                                "Dotation matériel ou carburant groupe",
                                "Dotation matériel ou carburant groupe",
                            ),
                            (
                                "Sponsoring de prix Hackathon 48h",
                                "Sponsoring de prix Hackathon 48h",
                            ),
                            (
                                "Animation d’ateliers techniques",
                                "Animation d’ateliers techniques",
                            ),
                            (
                                "Autre forme de mécénat",
                                "Autre forme de mécénat",
                            ),
                        ],
                        max_length=100,
                    ),
                ),
                ("details", models.TextField(blank=True)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("pending", "À traiter"),
                            ("contacted", "Contacté"),
                            ("closed", "Clôturé"),
                        ],
                        default="pending",
                        max_length=20,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "proposition de partenariat",
                "verbose_name_plural": "propositions de partenariat",
                "ordering": ["-created_at"],
            },
        ),
    ]

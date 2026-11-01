from django.db import migrations, models
import django.db.models.deletion


def migrate_proposal_statuses(apps, schema_editor):
    PartnerProposal = apps.get_model("partners", "PartnerProposal")
    PartnerProposal.objects.filter(status="contacted").update(status="pending")
    PartnerProposal.objects.filter(status="closed").update(status="rejected")


class Migration(migrations.Migration):
    dependencies = [
        ("partners", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="partnerproposal",
            name="partner_type",
            field=models.CharField(
                choices=[
                    ("Entreprise", "Entreprise"),
                    ("Université / École", "Université / École"),
                    ("Institution", "Institution"),
                    ("Espace Coworking", "Espace Coworking"),
                ],
                default="Entreprise",
                max_length=50,
            ),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name="partnerproposal",
            name="city",
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.AddField(
            model_name="partnerproposal",
            name="logo",
            field=models.ImageField(
                blank=True,
                null=True,
                upload_to="partners/logos/",
            ),
        ),
        migrations.AddField(
            model_name="partnerproposal",
            name="public_description",
            field=models.TextField(default=""),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name="partnerproposal",
            name="website",
            field=models.URLField(blank=True),
        ),
        migrations.AddField(
            model_name="partnerproposal",
            name="approved_partner",
            field=models.OneToOneField(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="source_proposal",
                to="partners.partner",
            ),
        ),
        migrations.RunPython(
            migrate_proposal_statuses,
            migrations.RunPython.noop,
        ),
        migrations.AlterField(
            model_name="partnerproposal",
            name="status",
            field=models.CharField(
                choices=[
                    ("pending", "À traiter"),
                    ("approved", "Approuvé"),
                    ("rejected", "Refusé"),
                ],
                default="pending",
                max_length=20,
            ),
        ),
    ]

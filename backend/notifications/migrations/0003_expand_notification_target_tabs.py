from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("notifications", "0002_notification_notification_user_recent_idx_and_more"),
    ]

    operations = [
        migrations.AlterField(
            model_name="notification",
            name="target_tab",
            field=models.CharField(
                choices=[
                    ("events", "Événements"),
                    ("forum", "Forum"),
                    ("projects", "Projets"),
                    ("trainings", "Formations"),
                    ("news", "Actualités"),
                    ("partners", "Partenaires"),
                    ("poll", "Sondage"),
                ],
                max_length=30,
            ),
        ),
    ]

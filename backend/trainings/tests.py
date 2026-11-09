from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import TrainingPathStep, TrainingResource


class TrainingCatalogApiTests(APITestCase):
    def setUp(self):
        TrainingResource.objects.all().delete()
        TrainingPathStep.objects.all().delete()
        self.resource = TrainingResource.objects.create(
            id="training-test",
            title="Guide de test",
            category=TrainingResource.Category.PYTHON,
            level=TrainingResource.Level.BEGINNER,
            summary="Résumé du guide.",
            content_markdown="# Contenu\n\nTexte du guide.",
            duration_minutes=25,
            instructor="Formatrice",
            download_size_kb=12,
            tags=["Python"],
        )
        TrainingResource.objects.create(
            id="training-draft",
            title="Fiche non publiée",
            category=TrainingResource.Category.GIT,
            level=TrainingResource.Level.BEGINNER,
            summary="Cette fiche est masquée.",
            content_markdown="Brouillon",
            duration_minutes=10,
            instructor="Formateur",
            download_size_kb=5,
            is_published=False,
        )
        self.step = TrainingPathStep.objects.create(
            step_number=1,
            title="Découvrir Python",
            description="Installer Python et exécuter un premier script.",
            tags=["Python", "Débutant"],
        )

    def test_resource_list_is_public_and_omits_full_markdown_content(self):
        response = self.client.get(reverse("training-resource-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["id"], self.resource.pk)
        self.assertEqual(response.data["results"][0]["durationMinutes"], 25)
        self.assertNotIn("contentMarkdown", response.data["results"][0])

    def test_resource_detail_returns_markdown_for_published_resource(self):
        response = self.client.get(
            reverse("training-resource-detail", kwargs={"resource_id": self.resource.pk})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["contentMarkdown"], "# Contenu\n\nTexte du guide.")

    def test_unpublished_resource_is_not_public(self):
        response = self.client.get(
            reverse("training-resource-detail", kwargs={"resource_id": "training-draft"})
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_learning_path_is_public_and_ordered(self):
        TrainingPathStep.objects.create(
            step_number=2,
            title="Étape suivante",
            description="Continuer.",
            tags=["Suite"],
        )

        response = self.client.get(reverse("training-path-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [step["step"] for step in response.data["results"]],
            [1, 2],
        )
        self.assertEqual(response.data["results"][0]["desc"], self.step.description)

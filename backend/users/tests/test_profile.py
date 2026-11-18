from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class UserProfileDeleteTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="member",
            email="member@example.com",
        )
        self.url = reverse("api_profile")

    def test_authenticated_user_can_delete_own_account(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(get_user_model().objects.filter(pk=self.user.pk).exists())

    def test_anonymous_user_cannot_delete_account(self):
        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertTrue(get_user_model().objects.filter(pk=self.user.pk).exists())

    def test_authenticated_user_can_update_profile_fields_used_by_frontend(self):
        self.client.force_authenticate(user=self.user)
        payload = {
            "first_name": "Aminata",
            "last_name": "Issa",
            "email": "aminata@example.com",
            "title": "Développeuse",
            "city": "Niamey",
            "phone": "+22712345678",
            "bio": "Profil mis à jour",
            "github_url": "https://github.com/aminata",
            "linkedin_url": "https://linkedin.com/in/aminata",
            "website": "https://example.com",
            "skills": "Python, Django",
            "is_mentor": True,
        }

        response = self.client.patch(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        for field in payload:
            with self.subTest(field=field):
                self.assertEqual(getattr(self.user, field), payload[field])
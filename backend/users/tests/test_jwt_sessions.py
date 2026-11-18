from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from ..tokens import issue_tokens


class JWTSessionTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="jwt-member",
            email="jwt-member@example.com",
            password="test-password",
        )
        self.tokens = issue_tokens(self.user)
        self.client.force_authenticate(user=self.user)
        self.logout_url = reverse("api_logout")
        self.refresh_url = reverse("token_refresh")

    def test_logout_blacklists_refresh_token(self):
        logout_response = self.client.post(
            self.logout_url,
            {"refresh": self.tokens["refresh"]},
            format="json",
        )
        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": self.tokens["refresh"]},
            format="json",
        )

        self.assertEqual(logout_response.status_code, status.HTTP_200_OK)
        self.assertEqual(refresh_response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_rejects_invalid_refresh_token(self):
        response = self.client.post(
            self.logout_url,
            {"refresh": "not-a-refresh-token"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_refresh_rotation_blacklists_previous_refresh_token(self):
        response = self.client.post(
            self.refresh_url,
            {"refresh": self.tokens["refresh"]},
            format="json",
        )
        old_token_response = self.client.post(
            self.refresh_url,
            {"refresh": self.tokens["refresh"]},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("refresh", response.data)
        self.assertEqual(old_token_response.status_code, status.HTTP_401_UNAUTHORIZED)
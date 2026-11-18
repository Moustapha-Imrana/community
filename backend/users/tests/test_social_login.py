from django.contrib.auth import get_user_model
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from unittest.mock import Mock, patch


@override_settings(
    GOOGLE_CLIENT_ID="google-test-client",
    GITHUB_CLIENT_ID="github-test-client",
    GITHUB_CLIENT_SECRET="github-test-secret",
    GITHUB_REDIRECT_URI="http://localhost:3000/auth/github/callback",
)
class SocialLoginTests(APITestCase):
    @patch("users.google_auth.id_token.verify_oauth2_token")
    def test_google_login_uses_verified_identity_and_issues_tokens(self, verify_token):
        verify_token.return_value = {
            "email": "google-member@example.com",
            "email_verified": True,
            "given_name": "Google",
            "family_name": "Member",
        }

        response = self.client.post(
            reverse("api_google_login"),
            {"credential": "mock-google-credential", "agree_terms": True},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertTrue(
            get_user_model().objects.filter(email="google-member@example.com").exists()
        )
        verify_token.assert_called_once()

    @patch("users.github_auth._session.get")
    @patch("users.github_auth._session.post")
    def test_github_login_uses_mocked_profile_and_issues_tokens(
        self,
        exchange_code,
        fetch_user,
    ):
        token_response = Mock()
        token_response.json.return_value = {"access_token": "mock-github-access"}
        exchange_code.return_value = token_response
        profile_response = Mock()
        profile_response.json.return_value = {
            "name": "GitHub Member",
            "html_url": "https://github.com/member",
            "bio": "Community member",
        }
        emails_response = Mock()
        emails_response.json.return_value = [
            {
                "email": "github-member@example.com",
                "verified": True,
                "primary": True,
            }
        ]
        fetch_user.side_effect = [profile_response, emails_response]

        response = self.client.post(
            reverse("api_github_login"),
            {"code": "mock-github-code", "agree_terms": True},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertTrue(
            get_user_model().objects.filter(email="github-member@example.com").exists()
        )
        exchange_code.assert_called_once()
        self.assertEqual(fetch_user.call_count, 2)
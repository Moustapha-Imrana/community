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
    def test_google_signup_requires_an_app_password_before_issuing_tokens(self, verify_token):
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
        self.assertTrue(response.data["password_setup_required"])
        self.assertNotIn("access", response.data)
        user = get_user_model().objects.get(email="google-member@example.com")
        self.assertFalse(user.has_usable_password())
        verify_token.assert_called_once()

    @patch("users.google_auth.id_token.verify_oauth2_token")
    def test_google_login_keeps_existing_app_password_accounts_signed_in(
        self, verify_token
    ):
        verify_token.return_value = {
            "email": "google-member@example.com",
            "email_verified": True,
        }
        get_user_model().objects.create_user(
            username="google-member@example.com",
            email="google-member@example.com",
            password="Existing-Strong-Passphrase-742!",
        )

        response = self.client.post(
            reverse("api_google_login"),
            {"credential": "mock-google-credential"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    @patch("users.google_auth.id_token.verify_oauth2_token")
    def test_google_account_can_set_an_app_password_after_google_verification(
        self, verify_token
    ):
        verify_token.return_value = {
            "email": "google-member@example.com",
            "email_verified": True,
        }
        user = get_user_model().objects.create_user(
            username="google-member@example.com",
            email="google-member@example.com",
        )
        user.set_unusable_password()
        user.save(update_fields=["password"])

        response = self.client.post(
            reverse("api_google_set_password"),
            {
                "credential": "mock-google-credential",
                "new_password": "Uncommon-Passphrase-742!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Uncommon-Passphrase-742!"))
        verify_token.assert_called_once()

    @patch("users.google_auth.id_token.verify_oauth2_token")
    def test_google_password_setup_rejects_weak_passwords(self, verify_token):
        verify_token.return_value = {
            "email": "google-member@example.com",
            "email_verified": True,
        }
        user = get_user_model().objects.create_user(
            username="google-member@example.com",
            email="google-member@example.com",
        )
        user.set_unusable_password()
        user.save(update_fields=["password"])

        response = self.client.post(
            reverse("api_google_set_password"),
            {"credential": "mock-google-credential", "new_password": "123"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("new_password", response.data)
        user.refresh_from_db()
        self.assertFalse(user.has_usable_password())

    @patch("users.google_auth.id_token.verify_oauth2_token")
    def test_google_password_setup_cannot_replace_an_existing_password(self, verify_token):
        verify_token.return_value = {
            "email": "google-member@example.com",
            "email_verified": True,
        }
        user = get_user_model().objects.create_user(
            username="google-member@example.com",
            email="google-member@example.com",
            password="Existing-Strong-Passphrase-742!",
        )

        response = self.client.post(
            reverse("api_google_set_password"),
            {
                "credential": "mock-google-credential",
                "new_password": "Another-Strong-Passphrase-742!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Existing-Strong-Passphrase-742!"))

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
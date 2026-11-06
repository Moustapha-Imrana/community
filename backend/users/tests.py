from io import BytesIO
import tempfile
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework.throttling import (
    AnonRateThrottle,
    ScopedRateThrottle,
    UserRateThrottle,
)
from unittest.mock import Mock, patch
from PIL import Image

from .tokens import issue_tokens


class ApiThrottleConfigurationTests(APITestCase):
    def test_default_throttles_cover_anonymous_and_authenticated_requests(self):
        throttle_classes = settings.REST_FRAMEWORK["DEFAULT_THROTTLE_CLASSES"]
        self.assertIn(
            "rest_framework.throttling.AnonRateThrottle",
            throttle_classes,
        )
        self.assertIn(
            "rest_framework.throttling.UserRateThrottle",
            throttle_classes,
        )
        rates = settings.REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]
        self.assertEqual(rates["anon"], "100/day")
        self.assertEqual(rates["user"], "1000/day")
        self.assertIsInstance(settings.REST_FRAMEWORK["NUM_PROXIES"], int)

    def test_login_and_oauth_have_explicit_throttle_scopes(self):
        rates = settings.REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]
        self.assertEqual(rates["login"], "5/min")
        self.assertEqual(rates["google"], "10/min")
        self.assertEqual(rates["github"], "10/min")

    def test_login_and_oauth_endpoints_enforce_their_scoped_rates(self):
        cache.clear()
        rates = {
            **ScopedRateThrottle.THROTTLE_RATES,
            "login": "1/min",
            "google": "1/min",
            "github": "1/min",
        }
        with patch.object(ScopedRateThrottle, "THROTTLE_RATES", rates):
            for route_name in ("api_login", "api_google_login", "api_github_login"):
                with self.subTest(route=route_name):
                    first_response = self.client.post(
                        reverse(route_name), {}, format="json"
                    )
                    second_response = self.client.post(
                        reverse(route_name), {}, format="json"
                    )

                    self.assertEqual(
                        first_response.status_code,
                        status.HTTP_400_BAD_REQUEST,
                    )
                    self.assertEqual(
                        second_response.status_code,
                        status.HTTP_429_TOO_MANY_REQUESTS,
                    )


    def test_anonymous_requests_to_unscoped_endpoints_are_throttled(self):
        cache.clear()
        rates = {**AnonRateThrottle.THROTTLE_RATES, "anon": "1/min"}
        with patch.object(AnonRateThrottle, "THROTTLE_RATES", rates):
            first_response = self.client.get(reverse("news-list"))
            second_response = self.client.get(reverse("news-list"))

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(second_response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_anonymous_throttling_uses_forwarded_client_ip(self):
        cache.clear()
        rest_framework = {
            **settings.REST_FRAMEWORK,
            "NUM_PROXIES": 1,
        }
        rates = {**AnonRateThrottle.THROTTLE_RATES, "anon": "1/min"}
        with (
            override_settings(REST_FRAMEWORK=rest_framework),
            patch.object(AnonRateThrottle, "THROTTLE_RATES", rates),
        ):
            first_response = self.client.get(
                reverse("news-list"),
                HTTP_X_FORWARDED_FOR="198.51.100.10",
            )
            second_response = self.client.get(
                reverse("news-list"),
                HTTP_X_FORWARDED_FOR="198.51.100.11",
            )

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(second_response.status_code, status.HTTP_200_OK)

    def test_authenticated_requests_to_unscoped_endpoints_are_throttled(self):
        user = get_user_model().objects.create_user(
            username="throttle-member",
            email="throttle-member@example.com",
        )
        cache.clear()
        rates = {**UserRateThrottle.THROTTLE_RATES, "user": "1/min"}
        with patch.object(UserRateThrottle, "THROTTLE_RATES", rates):
            self.client.force_authenticate(user=user)
            first_response = self.client.get(reverse("api_talent_directory"))
            second_response = self.client.get(reverse("api_talent_directory"))

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(second_response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class SensitiveRequestLoggingTests(APITestCase):
    def test_login_logs_exclude_email_password_and_authorization_token(self):
        email = "log-private@example.com"
        password = "request-body-password-should-not-be-logged"
        token = "authorization-token-should-not-be-logged"

        with self.assertLogs("django.request", level="WARNING") as captured:
            response = self.client.post(
                reverse("api_login"),
                {"email": email, "password": password},
                format="json",
                HTTP_AUTHORIZATION=f"Bearer {token}",
            )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        log_output = "\n".join(record.getMessage() for record in captured.records)
        self.assertNotIn(email, log_output)
        self.assertNotIn(password, log_output)
        self.assertNotIn(token, log_output)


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


class TalentDirectoryTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="member",
            email="member@example.com",
            first_name="Aminata",
            last_name="Issa",
            phone="+22700000000",
            city="Niamey",
            bio="Développeuse",
            skills="Python, Django",
            talent_directory_consent=True,
        )
        self.url = reverse("api_talent_directory")

    def test_authenticated_user_can_list_public_profiles_without_private_fields(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        profiles = response.data["results"]
        self.assertEqual(len(profiles), 1)
        self.assertEqual(profiles[0]["id"], str(self.user.id))
        self.assertEqual(profiles[0]["first_name"], "Aminata")
        self.assertEqual(profiles[0]["skills"], "Python, Django")
        self.assertNotIn("email", profiles[0])
        self.assertNotIn("phone", profiles[0])

    def test_anonymous_user_cannot_list_profiles(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_directory_only_returns_profiles_with_persisted_consent(self):
        other_user = get_user_model().objects.create_user(
            username="other-member",
            email="other-member@example.com",
            first_name="Moussa",
            last_name="Ali",
        )
        self.client.force_authenticate(user=self.user)

        consent_response = self.client.patch(
            reverse("api_profile"),
            {"talent_directory_consent": True},
            format="json",
        )
        directory_response = self.client.get(self.url)

        self.assertEqual(consent_response.status_code, status.HTTP_200_OK)
        self.assertTrue(consent_response.data["talent_directory_consent"])
        self.assertEqual(directory_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [profile["id"] for profile in directory_response.data["results"]],
            [str(self.user.id)],
        )
        self.assertNotIn(
            str(other_user.id),
            [profile["id"] for profile in directory_response.data["results"]],
        )

    def test_revoking_consent_removes_profile_from_directory(self):
        self.client.force_authenticate(user=self.user)
        self.client.patch(
            reverse("api_profile"),
            {"talent_directory_consent": True},
            format="json",
        )

        response = self.client.patch(
            reverse("api_profile"),
            {"talent_directory_consent": False},
            format="json",
        )
        directory_response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["talent_directory_consent"])
        self.assertEqual(directory_response.status_code, status.HTTP_200_OK)
        self.assertEqual(directory_response.data["results"], [])

    def test_directory_exposes_next_page_for_consented_profiles(self):
        user_model = get_user_model()
        for index in range(25):
            user_model.objects.create_user(
                username=f"directory-member-{index}",
                email=f"directory-member-{index}@example.com",
                first_name=f"Member {index:02}",
                talent_directory_consent=True,
            )
        user_model.objects.create_user(
            username="directory-no-consent",
            email="directory-no-consent@example.com",
            first_name="Hidden member",
            talent_directory_consent=False,
        )
        self.client.force_authenticate(user=self.user)

        first_page = self.client.get(self.url)
        second_page = self.client.get(self.url, {"page": 2})

        self.assertEqual(first_page.status_code, status.HTTP_200_OK)
        self.assertEqual(first_page.data["count"], 26)
        self.assertEqual(len(first_page.data["results"]), 25)
        self.assertIsNotNone(first_page.data["next"])
        self.assertEqual(second_page.status_code, status.HTTP_200_OK)
        self.assertEqual(len(second_page.data["results"]), 1)
        self.assertTrue(
            all(
                profile["id"] != str(
                    user_model.objects.get(username="directory-no-consent").pk
                )
                for profile in first_page.data["results"] + second_page.data["results"]
            )
        )


@override_settings(RESEND_API_KEY="test-key")
class TalentContactTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.sender = user_model.objects.create_user(
            username="sender",
            email="sender@example.com",
            first_name="Aminata",
            last_name="Issa",
        )
        self.recipient = user_model.objects.create_user(
            username="recipient",
            email="recipient@example.com",
            first_name="Moussa",
            last_name="Ali",
        )
        self.url = reverse("api_talent_contact", args=[self.recipient.id])
        self.payload = {"subject": "Proposition", "message": "Bonjour, échangeons."}

    @patch("users.views.resend.Emails.send")
    def test_authenticated_user_can_contact_member_without_exposing_email(self, send_email):
        self.client.force_authenticate(user=self.sender)

        response = self.client.post(self.url, self.payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        email = send_email.call_args.args[0]
        self.assertEqual(email["to"], [self.recipient.email])
        self.assertEqual(email["reply_to"], self.sender.email)
        self.assertNotIn(self.recipient.email, response.content.decode())

    def test_anonymous_user_cannot_send_message(self):
        response = self.client.post(self.url, self.payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_sender_cannot_contact_themselves(self):
        self.client.force_authenticate(user=self.sender)
        url = reverse("api_talent_contact", args=[self.sender.id])

        response = self.client.post(url, self.payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_subject_cannot_inject_email_headers(self):
        self.client.force_authenticate(user=self.sender)
        payload = {**self.payload, "subject": "Hello\r\nBcc: other@example.com"}

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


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


class AvatarValidationTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="avatar-member",
            email="avatar-member@example.com",
        )
        self.client.force_authenticate(user=self.user)
        self.url = reverse("api_profile")
        self.media_directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.media_directory.cleanup)
        self.media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        self.media_settings.enable()
        self.addCleanup(self.media_settings.disable)

    def image_upload(
        self,
        name="avatar.png",
        image_format="PNG",
        size=(10, 10),
        noisy=False,
    ):
        image_data = BytesIO()
        image = (
            Image.effect_noise(size, 100).convert("RGB")
            if noisy
            else Image.new("RGB", size, color="blue")
        )
        image.save(image_data, format=image_format)
        return SimpleUploadedFile(
            name,
            image_data.getvalue(),
            content_type=f"image/{image_format.lower()}",
        )

    def test_accepts_valid_png_avatar_under_size_limit(self):
        response = self.client.patch(
            self.url,
            {"avatar": self.image_upload()},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["avatar"])

    def test_rejects_avatar_larger_than_two_megabytes(self):
        upload = self.image_upload(size=(2000, 2000), noisy=True)
        self.assertGreater(upload.size, 2 * 1024 * 1024)

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_avatar_when_mime_type_and_extension_do_not_match(self):
        upload = self.image_upload(name="avatar.jpg")

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

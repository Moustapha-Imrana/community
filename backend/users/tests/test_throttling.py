from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework.throttling import (
    AnonRateThrottle,
    ScopedRateThrottle,
    UserRateThrottle,
)
from unittest.mock import patch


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
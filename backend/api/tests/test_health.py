from unittest.mock import patch

from django.db import OperationalError
from django.urls import reverse
from rest_framework.test import APITestCase


class HealthEndpointTests(APITestCase):
    def test_health_endpoint_is_public_and_returns_service_status(self):
        response = self.client.get(reverse("api-health"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "code": 200,
                "message": "Succès",
                "data": {"status": "ok"},
            },
        )

    @patch("api.views.connection.cursor", side_effect=OperationalError)
    def test_health_endpoint_returns_service_unavailable_when_database_fails(
        self,
        _cursor,
    ):
        response = self.client.get(reverse("api-health"))

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["data"], {"status": "unhealthy"})

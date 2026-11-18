from django.core.cache import cache
from django.urls import reverse
from rest_framework import status
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.test import APITestCase
from unittest.mock import patch

from ..models import MembershipRequest


class MembershipRequestTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.url = reverse("membership-request-create")
        self.payload = {
            "first_name": "Aminata",
            "last_name": "Issa",
            "email": " AMINATA@example.com ",
            "phone": "+22790000000",
            "city": "Niamey",
            "status_category": "Étudiante",
            "title": "Développeuse",
            "skills": "Python, Django",
            "availability": "Week-ends",
            "motivation": "Contribuer à la communauté.",
            "talent_directory_consent": True,
            "accepts_charter": True,
        }

    def test_anonymous_user_can_submit_a_pending_request(self):
        response = self.client.post(self.url, self.payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("email", response.data)

        membership_request = MembershipRequest.objects.get()
        self.assertEqual(membership_request.first_name, "Aminata")
        self.assertEqual(membership_request.last_name, "Issa")
        self.assertEqual(membership_request.email, "aminata@example.com")
        self.assertEqual(membership_request.phone, "+22790000000")
        self.assertEqual(membership_request.city, "Niamey")
        self.assertEqual(membership_request.status_category, "Étudiante")
        self.assertEqual(membership_request.title, "Développeuse")
        self.assertEqual(membership_request.skills, "Python, Django")
        self.assertEqual(membership_request.availability, "Week-ends")
        self.assertEqual(membership_request.motivation, "Contribuer à la communauté.")
        self.assertEqual(membership_request.status, MembershipRequest.Status.PENDING)
        self.assertTrue(membership_request.talent_directory_consent)
        self.assertTrue(membership_request.accepts_charter)

    def test_charter_acceptance_is_required(self):
        response = self.client.post(
            self.url,
            {**self.payload, "accepts_charter": False},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(MembershipRequest.objects.exists())

    def test_charter_acceptance_must_be_provided(self):
        payload = self.payload.copy()
        payload.pop("accepts_charter")

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_client_cannot_choose_review_status(self):
        response = self.client.post(
            self.url,
            {**self.payload, "status": "approved"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            MembershipRequest.objects.get().status,
            MembershipRequest.Status.PENDING,
        )

    @patch.object(
        ScopedRateThrottle,
        "THROTTLE_RATES",
        {**ScopedRateThrottle.THROTTLE_RATES, "membership_request": "1/hour"},
    )
    def test_public_submissions_are_rate_limited(self):
        first_response = self.client.post(self.url, self.payload, format="json")
        second_response = self.client.post(self.url, self.payload, format="json")

        self.assertEqual(first_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            second_response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS,
        )

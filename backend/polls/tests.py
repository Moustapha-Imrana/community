from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import WorkshopPollOption, WorkshopPollVote, WorkshopTopicSuggestion


class WorkshopPollApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.user = user_model.objects.create_user(
            username="poll-user",
            email="poll-user@example.com",
        )
        self.other_user = user_model.objects.create_user(
            username="other-poll-user",
            email="other-poll-user@example.com",
        )
        self.option = WorkshopPollOption.objects.create(
            id="poll-test",
            title="Atelier de test",
            description="Description du sujet.",
            suggested_instructor="Une formatrice",
            votes=2,
        )
        self.poll_url = reverse("workshop-poll")
        self.suggestions_url = reverse("workshop-topic-suggestions")

    def test_anonymous_users_cannot_read_or_vote(self):
        self.assertEqual(self.client.get(self.poll_url).status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(
            self.client.post(
                self.poll_url,
                {"option_id": self.option.pk},
                format="json",
            ).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_user_can_read_poll_state(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.poll_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        option_data = next(
            item for item in response.data["options"] if item["id"] == self.option.pk
        )
        self.assertEqual(option_data["votes"], 2)
        self.assertFalse(response.data["has_voted"])
        self.assertIsNone(response.data["voted_option_id"])

    def test_vote_is_persisted_and_user_cannot_vote_twice(self):
        self.client.force_authenticate(user=self.user)

        first_response = self.client.post(
            self.poll_url,
            {"option_id": self.option.pk},
            format="json",
        )

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        option_data = next(
            item
            for item in first_response.data["options"]
            if item["id"] == self.option.pk
        )
        self.assertEqual(option_data["votes"], 3)
        self.assertTrue(first_response.data["has_voted"])
        self.assertEqual(first_response.data["voted_option_id"], self.option.pk)
        self.assertEqual(WorkshopPollVote.objects.filter(user=self.user).count(), 1)

        second_response = self.client.post(
            self.poll_url,
            {"option_id": self.option.pk},
            format="json",
        )

        self.assertEqual(second_response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(WorkshopPollVote.objects.filter(user=self.user).count(), 1)

    def test_vote_is_limited_to_one_option_per_user(self):
        other_option = WorkshopPollOption.objects.create(
            id="poll-other-test",
            title="Autre atelier",
            description="Autre description.",
            suggested_instructor="Un formateur",
        )
        self.client.force_authenticate(user=self.user)
        self.client.post(
            self.poll_url,
            {"option_id": self.option.pk},
            format="json",
        )

        response = self.client.post(
            self.poll_url,
            {"option_id": other_option.pk},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertFalse(WorkshopPollVote.objects.filter(user=self.user, option=other_option).exists())
        self.assertEqual(WorkshopPollOption.objects.get(pk=other_option.pk).votes, 0)

    def test_vote_rejects_an_unknown_option(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.poll_url,
            {"option_id": "not-a-poll-option"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(WorkshopPollVote.objects.filter(user=self.user).exists())

    def test_authenticated_user_can_submit_non_empty_suggestion(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.suggestions_url,
            {"topic": "  Sécuriser une API Django  "},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        suggestion = WorkshopTopicSuggestion.objects.get()
        self.assertEqual(suggestion.topic, "Sécuriser une API Django")
        self.assertEqual(suggestion.user, self.user)

    def test_empty_suggestion_is_rejected(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.suggestions_url,
            {"topic": "   "},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(WorkshopTopicSuggestion.objects.exists())

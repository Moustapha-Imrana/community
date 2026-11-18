from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from ..models import BoardMember
from ..views import BOARD_CACHE_KEY


def board_queries(context):
    """Requêtes SQL qui lisent la table du bureau (ignore celles du cache en base)."""
    return [q for q in context.captured_queries if "boardmember" in q["sql"].lower()]


class BoardMemberListTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.url = reverse("board-list")
        user_model = get_user_model()

        self.president = user_model.objects.create_user(
            username="souleymane",
            email="souleymane@example.com",
            first_name="Souleymane",
            last_name="Diallo",
            phone="+22790000001",
        )
        self.treasurer = user_model.objects.create_user(
            username="farida",
            email="farida@example.com",
            first_name="Farida",
            phone="+22790000002",
        )
        BoardMember.objects.create(
            user=self.treasurer,
            position="Responsable Administration & Finances",
            order=2,
        )
        BoardMember.objects.create(
            user=self.president,
            position="Président",
            mission="Porte la vision de l'association.",
            order=1,
        )

    def test_anonymous_user_can_list_board_in_display_order(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [member["position"] for member in response.data],
            ["Président", "Responsable Administration & Finances"],
        )
        self.assertEqual(response.data[0]["name"], "Souleymane Diallo")
        self.assertEqual(response.data[0]["mission"], "Porte la vision de l'association.")

    def test_response_is_wrapped_by_the_standard_renderer(self):
        body = self.client.get(self.url).json()

        self.assertEqual(body["code"], 200)
        self.assertIsInstance(body["data"], list)
        self.assertEqual(len(body["data"]), 2)

    def test_response_never_exposes_private_fields(self):
        response = self.client.get(self.url)
        raw = response.content.decode()

        for member in response.data:
            self.assertEqual(
                set(member), {"id", "name", "position", "mission", "avatar"}
            )
        for private_value in (
            self.president.email,
            self.president.phone,
            self.treasurer.email,
            self.treasurer.phone,
        ):
            self.assertNotIn(private_value, raw)

    def test_name_falls_back_to_username_and_avatar_is_null_without_photo(self):
        user = get_user_model().objects.create_user(
            username="no-name-member", email="no-name@example.com"
        )
        BoardMember.objects.create(user=user, position="Membre", order=3)

        response = self.client.get(self.url)

        member = next(m for m in response.data if m["position"] == "Membre")
        self.assertEqual(member["name"], "no-name-member")
        self.assertIsNone(member["avatar"])

    def test_hidden_members_are_not_listed(self):
        BoardMember.objects.filter(user=self.treasurer).update(is_visible=False)

        response = self.client.get(self.url)

        self.assertEqual([m["position"] for m in response.data], ["Président"])

    def test_inactive_accounts_are_not_listed(self):
        self.treasurer.is_active = False
        self.treasurer.save()

        response = self.client.get(self.url)

        self.assertEqual([m["position"] for m in response.data], ["Président"])

    def test_board_is_served_from_cache_after_first_request(self):
        with CaptureQueriesContext(connection) as first:
            self.client.get(self.url)
        with CaptureQueriesContext(connection) as second:
            response = self.client.get(self.url)

        self.assertEqual(len(board_queries(first)), 1)
        self.assertEqual(board_queries(second), [])
        self.assertEqual(len(response.data), 2)

    def test_editing_a_board_member_invalidates_the_cache(self):
        self.client.get(self.url)
        self.assertIsNotNone(cache.get(BOARD_CACHE_KEY))

        BoardMember.objects.filter(user=self.president).first().save()
        self.assertIsNone(cache.get(BOARD_CACHE_KEY))

        board_member = BoardMember.objects.get(user=self.president)
        board_member.position = "Président fondateur"
        board_member.save()
        response = self.client.get(self.url)

        self.assertEqual(response.data[0]["position"], "Président fondateur")

    def test_deleting_a_board_member_invalidates_the_cache(self):
        self.client.get(self.url)

        BoardMember.objects.get(user=self.treasurer).delete()
        response = self.client.get(self.url)

        self.assertEqual([m["position"] for m in response.data], ["Président"])

    def test_renaming_a_board_user_invalidates_the_cache(self):
        self.client.get(self.url)

        self.president.first_name = "Souley"
        self.president.save()
        response = self.client.get(self.url)

        self.assertEqual(response.data[0]["name"], "Souley Diallo")

    def test_login_only_user_saves_do_not_invalidate_the_cache(self):
        self.client.get(self.url)

        self.president.save(update_fields=["last_login"])

        self.assertIsNotNone(cache.get(BOARD_CACHE_KEY))

    def test_saving_a_user_outside_the_board_does_not_invalidate_the_cache(self):
        outsider = get_user_model().objects.create_user(
            username="outsider", email="outsider@example.com"
        )
        self.client.get(self.url)

        outsider.first_name = "Autre"
        outsider.save()

        self.assertIsNotNone(cache.get(BOARD_CACHE_KEY))
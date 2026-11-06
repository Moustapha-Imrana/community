from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Notification


class NotificationApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.user = user_model.objects.create_user(
            username="notification-user",
            email="notification-user@example.com",
        )
        self.other_user = user_model.objects.create_user(
            username="other-notification-user",
            email="other-notification-user@example.com",
        )
        self.notification = Notification.objects.create(
            user=self.user,
            title="Nouvelle réponse",
            message="Une réponse a été publiée.",
            target_tab="forum",
        )
        self.list_url = reverse("notification-list")
        self.mark_all_url = reverse("notifications-mark-all-read")

    def test_notifications_require_authentication(self):
        self.assertEqual(
            self.client.get(self.list_url).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.post(self.mark_all_url).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_user_only_sees_own_notifications(self):
        Notification.objects.create(
            user=self.other_user,
            title="Notification privée",
            message="Ne doit pas être visible.",
            target_tab="projects",
        )
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["id"], str(self.notification.pk))
        self.assertEqual(response.data["results"][0]["target_tab"], "forum")

    def test_user_can_mark_own_notification_as_read(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("notification-mark-read", args=[self.notification.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["is_read"])
        self.notification.refresh_from_db()
        self.assertIsNotNone(self.notification.read_at)

    def test_user_cannot_mark_another_users_notification_as_read(self):
        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(
            reverse("notification-mark-read", args=[self.notification.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.notification.refresh_from_db()
        self.assertFalse(self.notification.is_read)

    def test_user_can_mark_all_own_notifications_as_read(self):
        other_notification = Notification.objects.create(
            user=self.other_user,
            title="Notification privée",
            message="À conserver non lue.",
            target_tab="projects",
        )
        self.client.force_authenticate(user=self.user)

        response = self.client.post(self.mark_all_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notification.refresh_from_db()
        other_notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)
        self.assertIsNotNone(self.notification.read_at)
        self.assertFalse(other_notification.is_read)

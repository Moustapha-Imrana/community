from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import CommunityEvent, EventRegistration
from notifications.models import Notification


class CommunityEventApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="event-member",
            email="event-member@example.com",
        )
        self.event = self.create_event(
            title="Atelier Django",
            date=date.today() + timedelta(days=2),
        )
        self.events_url = reverse("event-list")
        self.create_url = reverse("event-create")
        self.registration_url = reverse("event-register")

    def create_event(self, **overrides):
        values = {
            "title": "Atelier de la communauté",
            "pole_id": 1,
            "pole_name": "Formation",
            "category": "workshop",
            "summary": "Résumé de l’atelier.",
            "description": "Description détaillée de l’atelier.",
            "prerequisites": "Ordinateur portable",
            "materials_provided": "Connexion Internet",
            "location": "Niamey",
            "city": "Niamey",
            "date": date.today() + timedelta(days=7),
            "time": "09:00",
            "duration": "3 heures",
            "max_attendees": 20,
            "current_attendees": 0,
            "waiting_list_count": 0,
            "is_online": False,
            "meeting_link": "",
            "is_featured": False,
        }
        values.update(overrides)
        return CommunityEvent.objects.create(**values)

    def event_payload(self, **overrides):
        payload = {
            "title": "Nouvel atelier",
            "pole_id": 2,
            "pole_name": "Projets",
            "category": "workshop",
            "summary": "Résumé du nouvel atelier.",
            "description": "Description du nouvel atelier.",
            "prerequisites": "",
            "materials_provided": "",
            "location": "Niamey",
            "city": "Niamey",
            "date": (date.today() + timedelta(days=14)).isoformat(),
            "time": "10:00",
            "duration": "2 heures",
            "max_attendees": 15,
            "current_attendees": 0,
            "waiting_list_count": 0,
            "is_online": False,
            "meeting_link": "",
            "is_featured": False,
        }
        payload.update(overrides)
        return payload

    def test_event_list_is_public_and_ordered_by_date(self):
        earlier_event = self.create_event(
            title="Atelier plus proche",
            date=date.today() + timedelta(days=1),
        )

        response = self.client.get(self.events_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [event["id_event"] for event in response.data],
            [str(earlier_event.pk), str(self.event.pk)],
        )
        self.assertEqual(response.data[0]["title"], "Atelier plus proche")

    def test_anonymous_user_can_read_event_detail(self):
        response = self.client.get(
            reverse("event-detail", kwargs={"id_event": self.event.pk})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], self.event.title)
        self.assertEqual(response.data["city"], "Niamey")

    def test_anonymous_user_cannot_create_or_modify_events(self):
        create_response = self.client.post(
            self.create_url,
            self.event_payload(),
            format="json",
        )
        update_response = self.client.patch(
            reverse("event-detail", kwargs={"id_event": self.event.pk}),
            {"title": "Titre modifié"},
            format="json",
        )

        self.assertEqual(create_response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(update_response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.event.refresh_from_db()
        self.assertEqual(self.event.title, "Atelier Django")

    def test_authenticated_user_can_create_event(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.create_url,
            self.event_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            CommunityEvent.objects.filter(
                pk=response.data["id_event"],
                title="Nouvel atelier",
            ).exists()
        )

    def test_authenticated_user_can_update_and_delete_event(self):
        self.client.force_authenticate(user=self.user)
        detail_url = reverse("event-detail", kwargs={"id_event": self.event.pk})

        update_response = self.client.patch(
            detail_url,
            {"title": "Atelier mis à jour"},
            format="json",
        )

        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.event.refresh_from_db()
        self.assertEqual(self.event.title, "Atelier mis à jour")

        delete_response = self.client.delete(detail_url)

        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(CommunityEvent.objects.filter(pk=self.event.pk).exists())

    def test_event_cannot_be_created_with_more_attendees_than_capacity(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.create_url,
            self.event_payload(max_attendees=2, current_attendees=3),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("current_attendees", response.data)
        self.assertFalse(CommunityEvent.objects.filter(title="Nouvel atelier").exists())

    def test_guest_can_register_and_attendee_count_is_incremented(self):
        response = self.client.post(
            self.registration_url,
            {
                "event": str(self.event.pk),
                "name": "Aminata Issa",
                "email": "aminata@example.com",
                "phone": "+22790000000",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        registration = EventRegistration.objects.get(pk=response.data["id"])
        self.assertIsNone(registration.user)
        self.assertEqual(registration.event, self.event)
        self.event.refresh_from_db()
        self.assertEqual(self.event.current_attendees, 1)

    def test_authenticated_registration_is_linked_to_user(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.registration_url,
            {
                "event": str(self.event.pk),
                "name": "Membre connecté",
                "email": "member-registration@example.com",
                "phone": "",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        registration = EventRegistration.objects.get(pk=response.data["id"])
        self.assertEqual(registration.user, self.user)
        notification = Notification.objects.get(user=self.user)
        self.assertEqual(notification.target_tab, "events")
        self.assertIn(self.event.title, notification.message)

    def test_duplicate_registration_is_rejected_without_incrementing_attendees(self):
        EventRegistration.objects.create(
            event=self.event,
            name="Première inscription",
            email="member@example.com",
        )
        self.event.current_attendees = 1
        self.event.save(update_fields=["current_attendees"])

        response = self.client.post(
            self.registration_url,
            {
                "event": str(self.event.pk),
                "name": "Inscription en doublon",
                "email": "MEMBER@example.com",
                "phone": "",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.event.refresh_from_db()
        self.assertEqual(self.event.current_attendees, 1)
        self.assertEqual(EventRegistration.objects.filter(event=self.event).count(), 1)

    def test_registration_is_rejected_when_event_is_full(self):
        self.event.current_attendees = self.event.max_attendees
        self.event.save(update_fields=["current_attendees"])

        response = self.client.post(
            self.registration_url,
            {
                "event": str(self.event.pk),
                "name": "Nouvelle personne",
                "email": "new-person@example.com",
                "phone": "",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(EventRegistration.objects.filter(event=self.event).count(), 0)
        self.event.refresh_from_db()
        self.assertEqual(self.event.current_attendees, self.event.max_attendees)

    def test_my_registrations_requires_authentication_and_only_returns_own(self):
        other_user = get_user_model().objects.create_user(
            username="another-member",
            email="another-member@example.com",
        )
        EventRegistration.objects.create(
            event=self.event,
            user=self.user,
            name="Mon billet",
            email="mine@example.com",
        )
        EventRegistration.objects.create(
            event=self.event,
            user=other_user,
            name="Autre billet",
            email="other@example.com",
        )
        url = reverse("my-event-registrations")

        anonymous_response = self.client.get(url)
        self.client.force_authenticate(user=self.user)
        authenticated_response = self.client.get(url)

        self.assertEqual(anonymous_response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(authenticated_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(authenticated_response.data), 1)
        self.assertEqual(authenticated_response.data[0]["email"], "mine@example.com")

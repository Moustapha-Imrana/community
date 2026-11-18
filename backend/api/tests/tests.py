from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIRequestFactory

from ..permissions import IsOwnerOrReadOnly
from events.models import CommunityEvent, EventRegistration
from forums.models import ForumAnswer, ForumQuestion, ForumQuestionVote
from news.models import NewsArticle
from partners.models import Partner, PartnerProposal
from polls.models import WorkshopPollOption, WorkshopTopicSuggestion
from projects.models import CommunityProject, ProjectContribution
from trainings.models import TrainingPathStep, TrainingResource


class SeedDataCommandTests(TestCase):
    def run_seeder(self):
        call_command("seed_data", stdout=StringIO())

    def test_seed_data_populates_each_business_application_idempotently(self):
        self.run_seeder()
        self.run_seeder()

        self.assertEqual(
            get_user_model().objects.filter(username__startswith="seed-demo-").count(),
            2,
        )
        self.assertEqual(
            CommunityEvent.objects.filter(
                title="Atelier de démonstration : Git & GitHub"
            ).count(),
            1,
        )
        self.assertEqual(EventRegistration.objects.count(), 1)
        self.assertEqual(
            CommunityProject.objects.filter(slug="plateforme-agritech-demo").count(),
            1,
        )
        self.assertEqual(ProjectContribution.objects.count(), 1)
        self.assertEqual(
            ForumQuestion.objects.filter(
                title="Comment contribuer à un projet communautaire ?"
            ).count(),
            1,
        )
        self.assertEqual(ForumAnswer.objects.count(), 1)
        self.assertEqual(ForumQuestionVote.objects.count(), 1)
        self.assertEqual(
            Partner.objects.filter(name="Espace Numérique de démonstration").count(),
            1,
        )
        self.assertEqual(
            PartnerProposal.objects.filter(
                organization="Organisation de démonstration"
            ).count(),
            1,
        )
        self.assertEqual(
            NewsArticle.objects.filter(slug="bienvenue-dans-la-communaute-demo").count(),
            1,
        )
        self.assertEqual(WorkshopPollOption.objects.count(), 4)
        self.assertEqual(WorkshopTopicSuggestion.objects.count(), 1)
        self.assertEqual(TrainingResource.objects.count(), 3)
        self.assertEqual(TrainingPathStep.objects.count(), 6)

    def test_seed_accounts_are_inactive_and_have_no_usable_password(self):
        self.run_seeder()

        for user in get_user_model().objects.filter(username__startswith="seed-demo-"):
            with self.subTest(username=user.username):
                self.assertFalse(user.is_active)
                self.assertFalse(user.has_usable_password())

    def test_seeder_does_not_overwrite_existing_poll_results(self):
        option = WorkshopPollOption.objects.get(pk="poll-01")
        option.votes = 99
        option.save(update_fields=["votes"])

        self.run_seeder()

        option.refresh_from_db()
        self.assertEqual(option.votes, 99)


class IsOwnerOrReadOnlyTests(TestCase):
    def setUp(self):
        user_model = get_user_model()
        self.owner = user_model.objects.create_user(
            username="permission-owner",
            email="permission-owner@example.com",
        )
        self.other_user = user_model.objects.create_user(
            username="permission-other",
            email="permission-other@example.com",
        )
        self.project = type("OwnedObject", (), {"created_by": self.owner})()
        self.permission = IsOwnerOrReadOnly()
        self.request_factory = APIRequestFactory()

    def test_created_by_can_write_owned_objects(self):
        request = self.request_factory.patch("/")
        request.user = self.owner

        self.assertTrue(
            self.permission.has_object_permission(request, None, self.project)
        )

    def test_other_user_cannot_write_created_by_objects(self):
        request = self.request_factory.patch("/")
        request.user = self.other_user

        self.assertFalse(
            self.permission.has_object_permission(request, None, self.project)
        )

    def test_reads_remain_open(self):
        request = self.request_factory.get("/")

        self.assertTrue(
            self.permission.has_object_permission(request, None, self.project)
        )

from django.test import TestCase

from ..factories import (
    CommunityEventFactory,
    CommunityProjectFactory,
    EventRegistrationFactory,
    ForumAnswerFactory,
    ForumQuestionFactory,
    ForumQuestionVoteFactory,
    NewsArticleFactory,
    NotificationFactory,
    PartnerFactory,
    PartnerProposalFactory,
    PasswordResetOTPFactory,
    ProjectContributionFactory,
    TrainingPathStepFactory,
    TrainingResourceFactory,
    UserFactory,
    WorkshopPollOptionFactory,
    WorkshopPollVoteFactory,
    WorkshopTopicSuggestionFactory,
)
from partners.models import PartnerProposal


class DomainFactoryTests(TestCase):
    def test_factories_create_related_domain_records(self):
        user = UserFactory()
        event = CommunityEventFactory(created_by=user)
        registration = EventRegistrationFactory(event=event, user=user)
        project = CommunityProjectFactory(created_by=user)
        contribution = ProjectContributionFactory(project=project, user=user)
        question = ForumQuestionFactory(author=user)
        answer = ForumAnswerFactory(question=question, author=user)
        question_vote = ForumQuestionVoteFactory(question=question, user=user)
        article = NewsArticleFactory()
        partner = PartnerFactory()
        proposal = PartnerProposalFactory()
        poll_option = WorkshopPollOptionFactory()
        poll_vote = WorkshopPollVoteFactory(option=poll_option)
        suggestion = WorkshopTopicSuggestionFactory(user=user)
        resource = TrainingResourceFactory()
        path_step = TrainingPathStepFactory()
        notification = NotificationFactory(user=user)
        reset_otp = PasswordResetOTPFactory(user=user)

        self.assertTrue(user.check_password("test-password"))
        self.assertEqual(registration.event, event)
        self.assertEqual(registration.user, user)
        self.assertEqual(contribution.project, project)
        self.assertEqual(contribution.user, user)
        self.assertEqual(answer.question, question)
        self.assertEqual(answer.author, user)
        self.assertEqual(question_vote.user, user)
        self.assertTrue(article.slug)
        self.assertTrue(partner.name)
        self.assertEqual(proposal.status, PartnerProposal.Status.PENDING)
        self.assertEqual(poll_vote.option, poll_option)
        self.assertEqual(suggestion.user, user)
        self.assertTrue(resource.id)
        self.assertEqual(path_step.step_number, 1000)
        self.assertEqual(notification.user, user)
        self.assertEqual(reset_otp.user, user)

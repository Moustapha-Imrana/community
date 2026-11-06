import factory
from django.contrib.auth import get_user_model
from factory.django import DjangoModelFactory

from events.models import CommunityEvent, EventRegistration
from forums.models import ForumAnswer, ForumQuestion, ForumQuestionVote
from news.models import NewsArticle
from notifications.models import Notification
from partners.models import Partner, PartnerProposal
from polls.models import WorkshopPollOption, WorkshopPollVote, WorkshopTopicSuggestion
from projects.models import CommunityProject, ProjectContribution
from trainings.models import TrainingPathStep, TrainingResource
from users.models import PasswordResetOTP


class UserFactory(DjangoModelFactory):
    class Meta:
        model = get_user_model()

    username = factory.Sequence(lambda n: f"member-{n}")
    email = factory.Sequence(lambda n: f"member-{n}@example.com")

    @classmethod
    def _create(cls, model_class, *args, **kwargs):
        password = kwargs.pop("password", "test-password")
        user = super()._create(model_class, *args, **kwargs)
        user.set_password(password)
        user.save(update_fields=["password"])
        return user


class CommunityEventFactory(DjangoModelFactory):
    class Meta:
        model = CommunityEvent

    created_by = factory.SubFactory(UserFactory)
    title = factory.Sequence(lambda n: f"Community event {n}")
    pole_id = 1
    pole_name = "Engineering"
    category = "workshop"
    summary = "A community workshop."
    description = "Details about the workshop."
    location = "Community space"
    city = "Niamey"
    date = factory.Faker("date_object")
    time = "10:00"
    duration = "2 hours"
    max_attendees = 20


class EventRegistrationFactory(DjangoModelFactory):
    class Meta:
        model = EventRegistration

    event = factory.SubFactory(CommunityEventFactory)
    user = factory.SubFactory(UserFactory)
    name = factory.Sequence(lambda n: f"Member {n}")
    email = factory.Sequence(lambda n: f"registration-{n}@example.com")


class CommunityProjectFactory(DjangoModelFactory):
    class Meta:
        model = CommunityProject

    created_by = factory.SubFactory(UserFactory)
    title = factory.Sequence(lambda n: f"Community project {n}")
    slug = factory.Sequence(lambda n: f"community-project-{n}")
    tagline = "A project for the community."
    description = "Project details."
    category = "technology"
    status = "in_progress"


class ProjectContributionFactory(DjangoModelFactory):
    class Meta:
        model = ProjectContribution

    project = factory.SubFactory(CommunityProjectFactory)
    user = factory.SubFactory(UserFactory)
    message = "I would like to contribute."


class ForumQuestionFactory(DjangoModelFactory):
    class Meta:
        model = ForumQuestion

    author = factory.SubFactory(UserFactory)
    title = factory.Sequence(lambda n: f"Question {n}")
    content = "Question details."


class ForumAnswerFactory(DjangoModelFactory):
    class Meta:
        model = ForumAnswer

    question = factory.SubFactory(ForumQuestionFactory)
    author = factory.SubFactory(UserFactory)
    content = "Answer details."


class ForumQuestionVoteFactory(DjangoModelFactory):
    class Meta:
        model = ForumQuestionVote

    question = factory.SubFactory(ForumQuestionFactory)
    user = factory.SubFactory(UserFactory)


class NewsArticleFactory(DjangoModelFactory):
    class Meta:
        model = NewsArticle

    title = factory.Sequence(lambda n: f"Community news {n}")
    slug = factory.Sequence(lambda n: f"community-news-{n}")
    excerpt = "A short article summary."
    content = "Full article content."
    author = "Community team"
    category = NewsArticle.Category.ANNOUNCEMENT
    is_published = True


class PartnerFactory(DjangoModelFactory):
    class Meta:
        model = Partner

    name = factory.Sequence(lambda n: f"Community partner {n}")
    partner_type = Partner.PartnerType.COMPANY
    description = "Partner details."
    is_published = True


class PartnerProposalFactory(DjangoModelFactory):
    class Meta:
        model = PartnerProposal

    organization = factory.Sequence(lambda n: f"Organization {n}")
    partner_type = Partner.PartnerType.COMPANY
    public_description = "Proposal details."
    contact_name = "Contact person"
    contact_email = factory.Sequence(lambda n: f"contact-{n}@example.com")
    support_type = PartnerProposal.SupportType.OTHER


class WorkshopPollOptionFactory(DjangoModelFactory):
    class Meta:
        model = WorkshopPollOption

    id = factory.Sequence(lambda n: f"poll-option-{n}")
    title = factory.Sequence(lambda n: f"Workshop topic {n}")
    description = "Workshop details."
    suggested_instructor = "Community instructor"


class WorkshopPollVoteFactory(DjangoModelFactory):
    class Meta:
        model = WorkshopPollVote

    option = factory.SubFactory(WorkshopPollOptionFactory)
    user = factory.SubFactory(UserFactory)


class WorkshopTopicSuggestionFactory(DjangoModelFactory):
    class Meta:
        model = WorkshopTopicSuggestion

    user = factory.SubFactory(UserFactory)
    topic = factory.Sequence(lambda n: f"Suggested topic {n}")


class TrainingResourceFactory(DjangoModelFactory):
    class Meta:
        model = TrainingResource

    id = factory.Sequence(lambda n: f"training-resource-{n}")
    title = factory.Sequence(lambda n: f"Training resource {n}")
    category = TrainingResource.Category.PYTHON
    level = TrainingResource.Level.BEGINNER
    summary = "A short training summary."
    content_markdown = "Training content."
    duration_minutes = 30
    instructor = "Community instructor"
    download_size_kb = 10


class TrainingPathStepFactory(DjangoModelFactory):
    class Meta:
        model = TrainingPathStep

    step_number = factory.Sequence(lambda n: n + 1000)
    title = factory.Sequence(lambda n: f"Learning step {n + 1000}")
    description = "Learning step details."


class NotificationFactory(DjangoModelFactory):
    class Meta:
        model = Notification

    user = factory.SubFactory(UserFactory)
    title = factory.Sequence(lambda n: f"Notification {n}")
    message = "Notification details."
    target_tab = "events"


class PasswordResetOTPFactory(DjangoModelFactory):
    class Meta:
        model = PasswordResetOTP

    user = factory.SubFactory(UserFactory)
    code = factory.Sequence(lambda n: f"{n % 1_000_000:06d}")

from django.urls import path
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenRefreshView

from users.github_auth import GithubLoginView
from users.google_auth import GoogleLoginView, GoogleSetPasswordView
from users.membership_views import MembershipRequestCreateView
from users.views import (
    BoardMemberListView,
    ChangePasswordView,
    LoginView,
    LogoutView,
    RegisterView,
    RequestPasswordResetView,
    ResetPasswordView,
    TalentContactView,
    TalentDirectoryView,
    UserProfileView,
    VerifyOTPView,
)
from events.views import (
    CommunityEventCreateView,
    CommunityEventDetailView,
    CommunityEventListView,
    EventRegistrationCreateView,
    MyEventRegistrationsListView,
)
from projects.views import (
    CommunityProjectListView,
    CommunityProjectCreateView,
    CommunityProjectDetailView,
    JoinProjectView,
    UpdateContributionStatusView,
    ProjectContributionsListView,
    UserContributionsListView
)
from forums.views import (
    ForumAnswerListCreateView,
    ForumQuestionListCreateView,
    ForumQuestionVoteView,
)
from partners.views import PartnerListView, PartnerProposalCreateView
from news.views import NewsArticleDetailView, NewsArticleListView
from polls.views import WorkshopPollView, WorkshopTopicSuggestionView
from trainings.views import (
    TrainingPathStepListView,
    TrainingResourceDetailView,
    TrainingResourceListView,
)
from notifications.views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationsMarkAllReadView,
)

schema_view = get_schema_view(
    openapi.Info(
        title="Community API",
        default_version="v1",
        description="API documentation for the Community project",
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(email="imranamoustapha3@gmail.com"),
        license=openapi.License(name="BSD License"),
    ),
    public=True,
    permission_classes=(AllowAny,),
)

urlpatterns = [
    # --- Association (public) ---
    path("board/", BoardMemberListView.as_view(), name="board-list"),

    # --- Notifications ---
    path("notifications/", NotificationListView.as_view(), name="notification-list"),
    path(
        "notifications/<uuid:notification_id>/read/",
        NotificationMarkReadView.as_view(),
        name="notification-mark-read",
    ),
    path(
        "notifications/read-all/",
        NotificationsMarkAllReadView.as_view(),
        name="notifications-mark-all-read",
    ),

    # --- Formations ---
    path("trainings/resources/", TrainingResourceListView.as_view(), name="training-resource-list"),
    path(
        "trainings/resources/<slug:resource_id>/",
        TrainingResourceDetailView.as_view(),
        name="training-resource-detail",
    ),
    path("trainings/learning-path/", TrainingPathStepListView.as_view(), name="training-path-list"),

    # --- Actualités ---
    path("news/", NewsArticleListView.as_view(), name="news-list"),
    path(
        "news/<slug:slug>/",
        NewsArticleDetailView.as_view(),
        name="news-detail",
    ),

    # --- Sondage ---
    path("polls/workshop/", WorkshopPollView.as_view(), name="workshop-poll"),
    path(
        "polls/workshop/suggestions/",
        WorkshopTopicSuggestionView.as_view(),
        name="workshop-topic-suggestions",
    ),

    # --- Partenariats ---
    path("partners/", PartnerListView.as_view(), name="partner-list"),
    path(
        "partners/proposals/",
        PartnerProposalCreateView.as_view(),
        name="partner-proposal-create",
    ),

    # --- Forum ---
    path("forum/questions/", ForumQuestionListCreateView.as_view(), name="forum-question-list"),
    path(
        "forum/questions/<uuid:question_id>/vote/",
        ForumQuestionVoteView.as_view(),
        name="forum-question-vote",
    ),
    path(
        "forum/questions/<uuid:question_id>/answers/",
        ForumAnswerListCreateView.as_view(),
        name="forum-question-answers",
    ),

    # --- Projects ---
    path("projects/", CommunityProjectListView.as_view(), name="project-list"),
    path("projects/create/", CommunityProjectCreateView.as_view(), name="project-create"),
    path(
        "projects/<uuid:id_project>/",
        CommunityProjectDetailView.as_view(),
        name="project-detail",
    ),
    path('projects/<uuid:pk>/join/', JoinProjectView.as_view(), name='project-join'),
    path('projects/<uuid:pk>/contributions/', ProjectContributionsListView.as_view(), name='project-contributions-list'),
    path('contributions/<uuid:pk>/status/', UpdateContributionStatusView.as_view(), name='contribution-status-update'),
    path('my-contributions/', UserContributionsListView.as_view(), name='my-contributions'),

    # --- Events ---
    path("events/", CommunityEventListView.as_view(), name="event-list"),
    path("events/create/", CommunityEventCreateView.as_view(), name="event-create"),
    path("events/register/", EventRegistrationCreateView.as_view(), name="event-register"),
    # IMPORTANT : avant la route <uuid:...>
    path(
        "events/my-registrations/",
        MyEventRegistrationsListView.as_view(),
        name="my-event-registrations",
    ),
    path(
        "events/<uuid:id_event>/",
        CommunityEventDetailView.as_view(),
        name="event-detail",
    ),

    # --- Auth & Profil ---
    path(
        "membership/requests/",
        MembershipRequestCreateView.as_view(),
        name="membership-request-create",
    ),
    path("auth/register/", RegisterView.as_view(), name="api_register"),
    path("auth/login/", LoginView.as_view(), name="api_login"),
    path("auth/logout/", LogoutView.as_view(), name="api_logout"),
    path("auth/profile/", UserProfileView.as_view(), name="api_profile"),
    path("auth/users/", TalentDirectoryView.as_view(), name="api_talent_directory"),
    path(
        "auth/users/<uuid:user_id>/contact/",
        TalentContactView.as_view(),
        name="api_talent_contact",
    ),
    path("auth/change-password/", ChangePasswordView.as_view(), name="api_change_password"),
    path(
        "auth/password-reset/request/",
        RequestPasswordResetView.as_view(),
        name="api_password_reset_request",
    ),
    path(
        "auth/password-reset/verify/",
        VerifyOTPView.as_view(),
        name="api_password_reset_verify",
    ),
    path(
        "auth/password-reset/confirm/",
        ResetPasswordView.as_view(),
        name="api_password_reset_confirm",
    ),

    # Social
    path("auth/google/", GoogleLoginView.as_view(), name="api_google_login"),
    path(
        "auth/google/set-password/",
        GoogleSetPasswordView.as_view(),
        name="api_google_set_password",
    ),
    path("auth/github/", GithubLoginView.as_view(), name="api_github_login"),

    # JWT : renouvellement
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # Docs
    path("swagger/", schema_view.with_ui("swagger", cache_timeout=0), name="schema-swagger-ui"),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
]
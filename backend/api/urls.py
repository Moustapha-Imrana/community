from django.urls import path
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from accounts.google_auth import GoogleLoginView
from accounts.github_auth import GithubLoginView

from accounts.views import (
    ChangePasswordView,
    LoginView,
    LogoutView,
    RegisterView,
    UserProfileView,
    RequestPasswordResetView,
    VerifyOTPView,
    ResetPasswordView,
)

from event.views import (
    CommunityEventListView,
    CommunityEventCreateView,
    CommunityEventDetailView,
    EventRegistrationCreateView,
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
    # --- Event Endpoints ---
    path('events/', CommunityEventListView.as_view(), name='event-list'),
    path('events/create/', CommunityEventCreateView.as_view(), name='event-create'),
    path('events/register/', EventRegistrationCreateView.as_view(), name='event-register'),
    path('events/<uuid:pk>/', CommunityEventDetailView.as_view(), name='event-detail'),

    # --- Bloc Authentification et Profil (Regroupés sous "auth/") ---
    path("auth/register/", RegisterView.as_view(), name="api_register"),
    path("auth/login/", LoginView.as_view(), name="api_login"),
    path("auth/logout/", LogoutView.as_view(), name="api_logout"),
    path("auth/profile/", UserProfileView.as_view(), name="api_profile"),
    path("auth/change-password/", ChangePasswordView.as_view(), name="api_change_password"),
    path("auth/password-reset/request/", RequestPasswordResetView.as_view(), name="api_password_reset_request"),
    path("auth/password-reset/verify/", VerifyOTPView.as_view(), name="api_password_reset_verify"),
    path("auth/password-reset/confirm/", ResetPasswordView.as_view(), name="api_password_reset_confirm"),
    
    # Social Logins
    path("auth/google/", GoogleLoginView.as_view(), name="api_google_login"),
    path("auth/github/", GithubLoginView.as_view(), name="api_github_login"),
    
    # JWT Token Endpoints (Regroupés sous auth/)
    path("auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    
    # Documentation
    path("swagger/", schema_view.with_ui("swagger", cache_timeout=0), name="schema-swagger-ui"),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
]
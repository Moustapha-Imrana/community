from django.urls import path
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework.permissions import AllowAny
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
    # Authentification et profil
    path("register/", RegisterView.as_view(), name="api_register"),
    path("login/", LoginView.as_view(), name="api_login"),
    path("logout/", LogoutView.as_view(), name="api_logout"),
    path("profile/", UserProfileView.as_view(), name="api_profile"),
    path("change-password/", ChangePasswordView.as_view(), name="api_change_password"),
    path("password-reset/request/", RequestPasswordResetView.as_view(), name="api_password_reset_request"),
    path("password-reset/verify/", VerifyOTPView.as_view(), name="api_password_reset_verify"),
    path("password-reset/confirm/", ResetPasswordView.as_view(), name="api_password_reset_confirm"),
    
    # Google OAuth2 login
    path("google/", GoogleLoginView.as_view(), name="api_google_login"),
    
    # GitHub OAuth2 login
    path("github/", GithubLoginView.as_view(), name="api_github_login"),
    
    # Documentation
    path("swagger/", schema_view.with_ui("swagger", cache_timeout=0), name="schema-swagger-ui"),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
]
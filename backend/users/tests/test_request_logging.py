from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class SensitiveRequestLoggingTests(APITestCase):
    def test_login_logs_exclude_email_password_and_authorization_token(self):
        email = "log-private@example.com"
        password = "request-body-password-should-not-be-logged"
        token = "authorization-token-should-not-be-logged"

        with self.assertLogs("django.request", level="WARNING") as captured:
            response = self.client.post(
                reverse("api_login"),
                {"email": email, "password": password},
                format="json",
                HTTP_AUTHORIZATION=f"Bearer {token}",
            )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        log_output = "\n".join(record.getMessage() for record in captured.records)
        self.assertNotIn(email, log_output)
        self.assertNotIn(password, log_output)
        self.assertNotIn(token, log_output)
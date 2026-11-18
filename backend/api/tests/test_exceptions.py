from django.test import TestCase
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIRequestFactory

from ..exceptions import standard_exception_handler


class StandardExceptionHandlerTests(TestCase):
    def test_validation_errors_use_the_api_response_envelope(self):
        request = APIRequestFactory().post("/")
        response = standard_exception_handler(
            ValidationError({"email": ["Invalid email address."]}),
            {"request": request},
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data,
            {
                "code": 400,
                "message": "Requête invalide",
                "data": {"email": ["Invalid email address."]},
            },
        )

    def test_unknown_exceptions_are_left_for_django_to_handle(self):
        self.assertIsNone(standard_exception_handler(RuntimeError("failure"), {}))

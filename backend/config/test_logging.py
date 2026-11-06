from django.conf import settings
from django.test import SimpleTestCase


class ApiLoggingConfigurationTests(SimpleTestCase):
    def test_api_exceptions_use_the_standard_handler(self):
        self.assertEqual(
            settings.REST_FRAMEWORK["EXCEPTION_HANDLER"],
            "api.exceptions.standard_exception_handler",
        )

    def test_logging_uses_json_formatter(self):
        self.assertIn("console", settings.LOGGING["root"]["handlers"])
        self.assertEqual(
            settings.LOGGING["handlers"]["console"]["formatter"],
            "json",
        )
        self.assertIn("console", settings.LOGGING["loggers"]["django"]["handlers"])
        self.assertEqual(
            settings.LOGGING["formatters"]["json"]["()"],
            "pythonjsonlogger.json.JsonFormatter",
        )

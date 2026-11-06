from django.conf import settings
from django.test import SimpleTestCase

from .settings import _cache_configuration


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


class CacheConfigurationTests(SimpleTestCase):
    def test_redis_url_selects_shared_redis_cache(self):
        caches = _cache_configuration("redis://redis:6379/1", None, False)

        self.assertEqual(
            caches["default"],
            {
                "BACKEND": "django.core.cache.backends.redis.RedisCache",
                "LOCATION": "redis://redis:6379/1",
            },
        )

    def test_database_cache_is_the_non_debug_fallback(self):
        caches = _cache_configuration("", None, False)

        self.assertEqual(
            caches["default"]["BACKEND"],
            "django.core.cache.backends.db.DatabaseCache",
        )
        self.assertEqual(caches["default"]["LOCATION"], "django_cache")

    def test_locmem_cache_is_the_development_fallback(self):
        caches = _cache_configuration("", None, True)

        self.assertEqual(
            caches["default"]["BACKEND"],
            "django.core.cache.backends.locmem.LocMemCache",
        )

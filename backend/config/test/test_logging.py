from django.conf import settings
from django.test import SimpleTestCase

from ..settings import _cache_configuration, _security_configuration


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


class ProductionSecurityConfigurationTests(SimpleTestCase):
    def test_production_defaults_enable_https_and_secure_cookies(self):
        security = _security_configuration(False, {})

        self.assertTrue(security["SECURE_SSL_REDIRECT"])
        self.assertGreaterEqual(security["SECURE_HSTS_SECONDS"], 31536000)
        self.assertTrue(security["SECURE_HSTS_INCLUDE_SUBDOMAINS"])
        self.assertTrue(security["SECURE_HSTS_PRELOAD"])
        self.assertTrue(security["SESSION_COOKIE_SECURE"])
        self.assertTrue(security["CSRF_COOKIE_SECURE"])
        self.assertEqual(
            security["SECURE_PROXY_SSL_HEADER"],
            ("HTTP_X_FORWARDED_PROTO", "https"),
        )

    def test_debug_defaults_do_not_force_https_or_secure_cookies(self):
        security = _security_configuration(True, {})

        self.assertFalse(security["SECURE_SSL_REDIRECT"])
        self.assertEqual(security["SECURE_HSTS_SECONDS"], 0)
        self.assertFalse(security["SESSION_COOKIE_SECURE"])
        self.assertFalse(security["CSRF_COOKIE_SECURE"])

import json
import os
import subprocess
import sys
from pathlib import Path

from django.test import SimpleTestCase


class OriginEnvironmentSettingsTests(SimpleTestCase):
    def test_cors_and_csrf_origins_are_loaded_from_environment(self):
        environment = os.environ.copy()
        environment.update(
            {
                "DJANGO_DEBUG": "True",
                "DJANGO_SECRET_KEY": "test-settings-key",
                "CORS_ALLOWED_ORIGINS": (
                    "https://frontend.example, https://admin.example"
                ),
                "CSRF_TRUSTED_ORIGINS": (
                    "https://frontend.example,https://admin.example"
                ),
            }
        )
        output = subprocess.run(
            [
                sys.executable,
                "-c",
                (
                    "import json; from django.conf import settings; "
                    "print(json.dumps({"
                    "'cors': settings.CORS_ALLOWED_ORIGINS, "
                    "'csrf': settings.CSRF_TRUSTED_ORIGINS"
                    "}))"
                ),
            ],
            cwd=Path(__file__).resolve().parents[1],
            env=environment,
            capture_output=True,
            check=False,
            text=True,
        )

        self.assertEqual(output.returncode, 0)
        self.assertEqual(
            json.loads(output.stdout),
            {
                "cors": [
                    "https://frontend.example",
                    "https://admin.example",
                ],
                "csrf": [
                    "https://frontend.example",
                    "https://admin.example",
                ],
            },
        )

    def test_database_url_configures_postgresql(self):
        environment = os.environ.copy()
        environment.update(
            {
                "DJANGO_DEBUG": "True",
                "DJANGO_SECRET_KEY": "test-settings-key",
                "DATABASE_URL": "postgresql://dbuser:dbpassword@db:5432/community",
                "DATABASE_PATH": "/tmp/unused-community.sqlite3",
            }
        )
        output = subprocess.run(
            [
                sys.executable,
                "-c",
                (
                    "import json; from django.conf import settings; "
                    "database = settings.DATABASES['default']; "
                    "print(json.dumps({"
                    "'engine': database['ENGINE'], "
                    "'name': database['NAME'], "
                    "'host': database['HOST'], "
                    "'port': database['PORT']"
                    "}))"
                ),
            ],
            cwd=Path(__file__).resolve().parents[1],
            env=environment,
            capture_output=True,
            check=False,
            text=True,
        )

        self.assertEqual(output.returncode, 0, output.stderr)
        self.assertEqual(
            json.loads(output.stdout),
            {
                "engine": "django.db.backends.postgresql",
                "name": "community",
                "host": "db",
                "port": 5432,
            },
        )

    def test_empty_database_url_keeps_sqlite_fallback(self):
        environment = os.environ.copy()
        environment.update(
            {
                "DJANGO_DEBUG": "True",
                "DJANGO_SECRET_KEY": "test-settings-key",
                "DATABASE_URL": "",
                "DATABASE_PATH": "/tmp/community-fallback.sqlite3",
            }
        )
        output = subprocess.run(
            [
                sys.executable,
                "-c",
                (
                    "import json; from django.conf import settings; "
                    "database = settings.DATABASES['default']; "
                    "print(json.dumps({"
                    "'engine': database['ENGINE'], "
                    "'name': database['NAME']"
                    "}))"
                ),
            ],
            cwd=Path(__file__).resolve().parents[1],
            env=environment,
            capture_output=True,
            check=False,
            text=True,
        )

        self.assertEqual(output.returncode, 0, output.stderr)
        self.assertEqual(
            json.loads(output.stdout),
            {
                "engine": "django.db.backends.sqlite3",
                "name": "/tmp/community-fallback.sqlite3",
            },
        )

    def test_s3_storage_is_opt_in(self):
        environment = os.environ.copy()
        environment.update(
            {
                "DJANGO_DEBUG": "True",
                "DJANGO_SECRET_KEY": "test-settings-key",
                "USE_S3_STORAGE": "True",
                "AWS_STORAGE_BUCKET_NAME": "community-test-bucket",
                "AWS_S3_REGION_NAME": "eu-west-1",
            }
        )
        output = subprocess.run(
            [
                sys.executable,
                "-c",
                (
                    "import json; from django.conf import settings; "
                    "print(json.dumps({"
                    "'enabled': settings.USE_S3_STORAGE, "
                    "'installed': 'storages' in settings.INSTALLED_APPS, "
                    "'backend': settings.STORAGES['default']['BACKEND'], "
                    "'bucket': settings.AWS_STORAGE_BUCKET_NAME, "
                    "'region': settings.AWS_S3_REGION_NAME"
                    "}))"
                ),
            ],
            cwd=Path(__file__).resolve().parents[1],
            env=environment,
            capture_output=True,
            check=False,
            text=True,
        )

        self.assertEqual(output.returncode, 0, output.stderr)
        self.assertEqual(
            json.loads(output.stdout),
            {
                "enabled": True,
                "installed": True,
                "backend": "storages.backends.s3.S3Storage",
                "bucket": "community-test-bucket",
                "region": "eu-west-1",
            },
        )

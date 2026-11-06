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

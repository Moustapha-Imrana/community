import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AvatarContentValidationTests(APITestCase):
    def setUp(self):
        user = get_user_model().objects.create_user(
            username="avatar-content-member",
            email="avatar-content-member@example.com",
        )
        self.client.force_authenticate(user=user)
        self.url = reverse("api_profile")
        self.media_directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.media_directory.cleanup)
        media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)

    def test_rejects_svg_content_disguised_as_png(self):
        upload = SimpleUploadedFile(
            "avatar.png",
            b"<svg xmlns='http://www.w3.org/2000/svg'></svg>",
            content_type="image/png",
        )

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

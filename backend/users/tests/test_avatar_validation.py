import tempfile
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase


class AvatarValidationTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="avatar-member",
            email="avatar-member@example.com",
        )
        self.client.force_authenticate(user=self.user)
        self.url = reverse("api_profile")
        self.media_directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.media_directory.cleanup)
        self.media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        self.media_settings.enable()
        self.addCleanup(self.media_settings.disable)

    def image_upload(
        self,
        name="avatar.png",
        image_format="PNG",
        size=(10, 10),
        noisy=False,
    ):
        image_data = BytesIO()
        image = (
            Image.effect_noise(size, 100).convert("RGB")
            if noisy
            else Image.new("RGB", size, color="blue")
        )
        image.save(image_data, format=image_format)
        return SimpleUploadedFile(
            name,
            image_data.getvalue(),
            content_type=f"image/{image_format.lower()}",
        )

    def test_accepts_valid_png_avatar_under_size_limit(self):
        response = self.client.patch(
            self.url,
            {"avatar": self.image_upload()},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["avatar"])

    def test_replacing_avatar_deletes_the_previous_file(self):
        first_response = self.client.patch(
            self.url,
            {"avatar": self.image_upload(name="first.png")},
            format="multipart",
        )
        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        previous_avatar_name = self.user.avatar.name
        self.assertTrue(self.user.avatar.storage.exists(self.user.avatar.name))

        replacement_response = self.client.patch(
            self.url,
            {"avatar": self.image_upload(name="replacement.png")},
            format="multipart",
        )

        self.assertEqual(replacement_response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertNotEqual(self.user.avatar.name, previous_avatar_name)
        self.assertFalse(self.user.avatar.storage.exists(previous_avatar_name))
        self.assertTrue(self.user.avatar.storage.exists(self.user.avatar.name))

    def test_rejects_avatar_larger_than_two_megabytes(self):
        upload = self.image_upload(size=(2000, 2000), noisy=True)
        self.assertGreater(upload.size, 2 * 1024 * 1024)

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_avatar_when_mime_type_and_extension_do_not_match(self):
        upload = self.image_upload(name="avatar.jpg")

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
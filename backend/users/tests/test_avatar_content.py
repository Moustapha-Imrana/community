from io import BytesIO
import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.test import APITestCase

from ..serializers import UserSerializer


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

    def test_serializer_rejects_svg_bytes_even_when_extension_and_mime_match(self):
        upload = SimpleUploadedFile(
            "avatar.png",
            b"<svg xmlns='http://www.w3.org/2000/svg'></svg>",
            content_type="image/png",
        )

        with self.assertRaises(ValidationError):
            UserSerializer().validate_avatar(upload)

    def test_rejects_real_jpeg_bytes_disguised_as_png(self):
        image_bytes = BytesIO()
        Image.new("RGB", (4, 4), color="blue").save(image_bytes, format="JPEG")
        upload = SimpleUploadedFile(
            "avatar.png",
            image_bytes.getvalue(),
            content_type="image/png",
        )

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_real_png_bytes_disguised_as_jpeg(self):
        image_bytes = BytesIO()
        Image.new("RGB", (4, 4), color="blue").save(image_bytes, format="PNG")
        upload = SimpleUploadedFile(
            "avatar.jpg",
            image_bytes.getvalue(),
            content_type="image/jpeg",
        )

        response = self.client.patch(
            self.url,
            {"avatar": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

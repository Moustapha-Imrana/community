from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import NewsArticle


class NewsArticleApiTests(APITestCase):
    def setUp(self):
        self.published_article = NewsArticle.objects.create(
            title="Actualité publiée",
            slug="actualite-publiee",
            excerpt="Résumé de l’actualité.",
            content="Contenu complet de l’actualité.",
            author="Bureau de coordination",
            author_role="Coordination",
            reading_minutes=3,
            category=NewsArticle.Category.ANNOUNCEMENT,
            tags=["Communauté"],
            is_published=True,
        )
        NewsArticle.objects.create(
            title="Brouillon privé",
            slug="brouillon-prive",
            excerpt="Ce brouillon ne doit pas être public.",
            content="Contenu privé.",
            author="Bureau de coordination",
            category=NewsArticle.Category.REPORT,
            is_published=False,
        )

    def test_list_returns_published_articles_without_full_content(self):
        response = self.client.get(reverse("news-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["slug"], self.published_article.slug)
        self.assertEqual(response.data["results"][0]["readTime"], "3 min")
        self.assertNotIn("content", response.data["results"][0])

    def test_published_article_detail_contains_full_content(self):
        response = self.client.get(
            reverse("news-detail", kwargs={"slug": self.published_article.slug})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["content"], "Contenu complet de l’actualité.")

    def test_unpublished_article_is_not_public(self):
        response = self.client.get(
            reverse("news-detail", kwargs={"slug": "brouillon-prive"})
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

from rest_framework import generics, permissions

from .models import NewsArticle
from .serializers import NewsArticleDetailSerializer, NewsArticleListSerializer


class NewsArticleListView(generics.ListAPIView):
    """Liste les actualités publiées, sans le corps complet des articles."""

    serializer_class = NewsArticleListSerializer
    permission_classes = [permissions.AllowAny]
    queryset = NewsArticle.objects.filter(is_published=True)


class NewsArticleDetailView(generics.RetrieveAPIView):
    """Renvoie le contenu d'une actualité publiée identifiée par son slug."""

    serializer_class = NewsArticleDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    queryset = NewsArticle.objects.filter(is_published=True)

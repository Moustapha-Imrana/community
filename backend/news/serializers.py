from rest_framework import serializers

from .models import NewsArticle


class NewsArticleListSerializer(serializers.ModelSerializer):
    authorRole = serializers.CharField(source="author_role", read_only=True)
    publishedAt = serializers.DateTimeField(source="published_at", read_only=True)
    readTime = serializers.SerializerMethodField()
    coverImage = serializers.ImageField(source="cover_image", read_only=True)

    class Meta:
        model = NewsArticle
        fields = [
            "id",
            "title",
            "slug",
            "excerpt",
            "author",
            "authorRole",
            "publishedAt",
            "readTime",
            "category",
            "tags",
            "coverImage",
        ]
        read_only_fields = fields

    def get_readTime(self, obj):
        return f"{obj.reading_minutes} min"


class NewsArticleDetailSerializer(NewsArticleListSerializer):
    class Meta(NewsArticleListSerializer.Meta):
        fields = [*NewsArticleListSerializer.Meta.fields, "content"]

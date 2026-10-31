from rest_framework import serializers

from .models import ForumAnswer, ForumQuestion


class ForumQuestionSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_city = serializers.CharField(source="author.city", read_only=True)
    author_role = serializers.SerializerMethodField()
    answers_count = serializers.IntegerField(read_only=True)
    upvotes = serializers.IntegerField(read_only=True)
    has_voted = serializers.SerializerMethodField()

    class Meta:
        model = ForumQuestion
        fields = [
            "id",
            "title",
            "content",
            "tags",
            "created_at",
            "author_name",
            "author_city",
            "author_role",
            "answers_count",
            "upvotes",
            "has_voted",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "author_name",
            "author_city",
            "author_role",
            "answers_count",
            "upvotes",
            "has_voted",
        ]

    def get_author_name(self, question):
        full_name = f"{question.author.first_name} {question.author.last_name}".strip()
        return full_name or question.author.username

    def get_author_role(self, question):
        return "Mentor" if question.author.is_mentor else (question.author.title or "Membre")

    def get_has_voted(self, question):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return question.votes.filter(user=request.user).exists()


class ForumQuestionCreateSerializer(serializers.ModelSerializer):
    tags = serializers.ListField(
        child=serializers.CharField(max_length=40, trim_whitespace=True),
        required=False,
        allow_empty=True,
        max_length=10,
    )

    class Meta:
        model = ForumQuestion
        fields = ["title", "content", "tags"]

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Le titre est obligatoire.")
        return value

    def validate_content(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Le contenu est obligatoire.")
        return value

    def validate_tags(self, values):
        return list(dict.fromkeys(tag.strip() for tag in values if tag.strip()))


class ForumAnswerSerializer(serializers.ModelSerializer):
    author_id = serializers.UUIDField(source="author.id", read_only=True)
    author_name = serializers.SerializerMethodField()
    is_accepted = serializers.SerializerMethodField()
    upvotes = serializers.SerializerMethodField()
    parent = serializers.PrimaryKeyRelatedField(
        queryset=ForumAnswer.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = ForumAnswer
        fields = [
            "id",
            "question",
            "parent",
            "author_id",
            "author_name",
            "content",
            "created_at",
            "upvotes",
            "is_accepted",
        ]
        read_only_fields = [
            "id",
            "question",
            "author_id",
            "author_name",
            "created_at",
            "upvotes",
            "is_accepted",
        ]

    def validate_parent(self, parent):
        question = self.context.get("question")
        if parent and question and parent.question_id != question.id:
            raise serializers.ValidationError(
                "La réponse ciblée doit appartenir à cette discussion."
            )
        return parent

    def get_author_name(self, answer):
        full_name = f"{answer.author.first_name} {answer.author.last_name}".strip()
        return full_name or answer.author.username

    def get_is_accepted(self, _answer):
        return False

    def get_upvotes(self, _answer):
        return 0

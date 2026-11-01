from rest_framework import serializers

from .models import TrainingPathStep, TrainingResource


class TrainingResourceListSerializer(serializers.ModelSerializer):
    durationMinutes = serializers.IntegerField(source="duration_minutes", read_only=True)
    downloadSizeKb = serializers.IntegerField(source="download_size_kb", read_only=True)

    class Meta:
        model = TrainingResource
        fields = [
            "id",
            "title",
            "category",
            "level",
            "summary",
            "durationMinutes",
            "instructor",
            "downloadSizeKb",
            "tags",
        ]
        read_only_fields = fields


class TrainingResourceDetailSerializer(TrainingResourceListSerializer):
    contentMarkdown = serializers.CharField(source="content_markdown", read_only=True)

    class Meta(TrainingResourceListSerializer.Meta):
        fields = [*TrainingResourceListSerializer.Meta.fields, "contentMarkdown"]


class TrainingPathStepSerializer(serializers.ModelSerializer):
    step = serializers.IntegerField(source="step_number", read_only=True)
    desc = serializers.CharField(source="description", read_only=True)

    class Meta:
        model = TrainingPathStep
        fields = ["step", "title", "desc", "tags"]
        read_only_fields = fields

from rest_framework import serializers

from .models import WorkshopPollOption, WorkshopTopicSuggestion


class WorkshopPollOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkshopPollOption
        fields = ["id", "title", "description", "suggested_instructor", "votes"]


class WorkshopPollVoteSerializer(serializers.Serializer):
    option_id = serializers.PrimaryKeyRelatedField(
        queryset=WorkshopPollOption.objects.all(),
        source="option",
    )


class WorkshopTopicSuggestionSerializer(serializers.ModelSerializer):
    topic = serializers.CharField(max_length=300, trim_whitespace=True)

    class Meta:
        model = WorkshopTopicSuggestion
        fields = ["topic"]

    def validate_topic(self, value):
        if not value:
            raise serializers.ValidationError("La suggestion ne peut pas être vide.")
        return value

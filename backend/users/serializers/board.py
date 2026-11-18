from rest_framework import serializers

from ..models import BoardMember


class BoardMemberSerializer(serializers.ModelSerializer):
    """Bureau public : nom, poste, mission et avatar uniquement (aucun email ni téléphone)."""

    name = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = BoardMember
        fields = ("id", "name", "position", "mission", "avatar")
        read_only_fields = fields

    def get_name(self, obj):
        user = obj.user
        return f"{user.first_name} {user.last_name}".strip() or user.username

    def get_avatar(self, obj):
        avatar = obj.user.avatar
        if not avatar:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(avatar.url) if request else avatar.url
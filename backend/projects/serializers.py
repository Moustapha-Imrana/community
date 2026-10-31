from rest_framework import serializers
from .models import CommunityProject, ProjectContribution

class CommunityProjectSerializer(serializers.ModelSerializer):
    """Sérialiseur pour la gestion des projets communautaires."""
    
    # Champ optionnel pour afficher le nom du créateur en lecture seule
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = CommunityProject
        fields = [
            "id",
            "created_by",
            "created_by_username",
            "title",
            "slug",
            "tagline",
            "description",
            "category",
            "status",
            "githubUrl",
            "demoUrl",
            "techStack",
            "leads",
            "seekingSkills",
            "contributorsCount",
            "needsContributors",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]

    def create(self, validated_data):
        # Associe automatiquement l'utilisateur connecté au projet
        request = self.context.get("request")
        if request and hasattr(request, "user") and request.user.is_authenticated:
            validated_data["created_by"] = request.user
        return super().create(validated_data)
    

class ProjectContributionSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')
    project_title = serializers.ReadOnlyField(source='project.title')

    class Meta:
        model = ProjectContribution
        fields = ['id', 'project', 'project_title', 'user', 'username', 'status', 'message', 'created_at']
        read_only_fields = ['id', 'user', 'status', 'created_at']
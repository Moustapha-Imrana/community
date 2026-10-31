from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import CommunityProject, ProjectContribution
from .serializers import CommunityProjectSerializer, ProjectContributionSerializer


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Permission permettant uniquement au créateur d'un projet de le modifier ou de le supprimer.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.created_by == request.user


class CommunityProjectListView(generics.ListAPIView):
    """Liste tous les projets communautaires avec options de filtre et recherche."""
    queryset = CommunityProject.objects.all()
    serializer_class = CommunityProjectSerializer
    permission_classes = [permissions.AllowAny]
    
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['category', 'status', 'needsContributors']
    search_fields = ['title', 'tagline', 'description', 'techStack']
    ordering_fields = ['created_at', 'contributorsCount']
    ordering = ['-created_at']


class CommunityProjectCreateView(generics.CreateAPIView):
    """Créer un nouveau projet communautaire (authentification requise)."""
    queryset = CommunityProject.objects.all()
    serializer_class = CommunityProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class CommunityProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Afficher, mettre à jour ou supprimer un projet spécifique."""
    queryset = CommunityProject.objects.all()
    serializer_class = CommunityProjectSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    lookup_field = 'id'
    lookup_url_kwarg = 'id_project'
    

class JoinProjectView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        project = get_object_or_404(CommunityProject, pk=pk)
        
        # Vérifier si l'utilisateur a déjà envoyé une demande
        if ProjectContribution.objects.filter(project=project, user=request.user).exists():
            return Response(
                {"detail": "Vous avez déjà soumis une demande pour ce projet."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        contribution = ProjectContribution.objects.create(
            project=project,
            user=request.user,
            message=request.data.get('message', '')
        )
        serializer = ProjectContributionSerializer(contribution)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    

class ProjectContributionsListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProjectContributionSerializer

    def get_queryset(self):
        project_id = self.kwargs['pk']
        project = get_object_or_404(CommunityProject, pk=project_id)
        
        # Vérifier que l'utilisateur connecté est bien le créateur du projet
        if project.created_by != self.request.user:
            return ProjectContribution.objects.none()
        
        return ProjectContribution.objects.filter(project=project)


class UpdateContributionStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        contribution = get_object_or_404(ProjectContribution, pk=pk)
        
        # Vérifier que le demandeur est bien le créateur du projet associé
        if contribution.project.created_by != request.user:
            return Response({"detail": "Action non autorisée."}, status=status.HTTP_403_FORBIDDEN)
        
        new_status = request.data.get('status') # 'accepted' ou 'rejected'
        if new_status not in ['accepted', 'rejected']:
            return Response({"detail": "Statut invalide."}, status=status.HTTP_400_BAD_REQUEST)
        
        contribution.status = new_status
        contribution.save()
        
        serializer = ProjectContributionSerializer(contribution)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class UserContributionsListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProjectContributionSerializer

    def get_queryset(self):
        return ProjectContribution.objects.filter(user=self.request.user)
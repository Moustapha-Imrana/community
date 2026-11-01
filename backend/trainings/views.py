from rest_framework import generics, permissions

from .models import TrainingPathStep, TrainingResource
from .serializers import (
    TrainingPathStepSerializer,
    TrainingResourceDetailSerializer,
    TrainingResourceListSerializer,
)


class TrainingResourceListView(generics.ListAPIView):
    serializer_class = TrainingResourceListSerializer
    permission_classes = [permissions.AllowAny]
    queryset = TrainingResource.objects.filter(is_published=True)


class TrainingResourceDetailView(generics.RetrieveAPIView):
    serializer_class = TrainingResourceDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "id"
    lookup_url_kwarg = "resource_id"
    queryset = TrainingResource.objects.filter(is_published=True)


class TrainingPathStepListView(generics.ListAPIView):
    serializer_class = TrainingPathStepSerializer
    permission_classes = [permissions.AllowAny]
    queryset = TrainingPathStep.objects.filter(is_published=True)

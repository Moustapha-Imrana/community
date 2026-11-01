from django.db import transaction
from django.db.models import F
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import WorkshopPollOption, WorkshopPollVote, WorkshopTopicSuggestion
from .serializers import (
    WorkshopPollOptionSerializer,
    WorkshopPollVoteSerializer,
    WorkshopTopicSuggestionSerializer,
)


def workshop_poll_data(user):
    options = WorkshopPollOption.objects.all()
    vote = WorkshopPollVote.objects.filter(user=user).first()
    return {
        "options": WorkshopPollOptionSerializer(options, many=True).data,
        "has_voted": vote is not None,
        "voted_option_id": vote.option_id if vote else None,
    }


class WorkshopPollView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(workshop_poll_data(request.user))

    def post(self, request):
        serializer = WorkshopPollVoteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        option = serializer.validated_data["option"]

        with transaction.atomic():
            _, created = WorkshopPollVote.objects.get_or_create(
                user=request.user,
                defaults={"option": option},
            )
            if not created:
                return Response(
                    {"detail": "Vous avez déjà voté pour un atelier."},
                    status=status.HTTP_409_CONFLICT,
                )
            WorkshopPollOption.objects.filter(pk=option.pk).update(
                votes=F("votes") + 1
            )

        return Response(workshop_poll_data(request.user), status=status.HTTP_200_OK)


class WorkshopTopicSuggestionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = WorkshopTopicSuggestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(
            {"message": "Votre suggestion a été transmise aux coordinateurs pédagogiques."},
            status=status.HTTP_201_CREATED,
        )

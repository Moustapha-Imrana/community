from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ForumAnswer, ForumQuestion, ForumQuestionVote
from .serializers import (
    ForumAnswerSerializer,
    ForumQuestionCreateSerializer,
    ForumQuestionSerializer,
)
from notifications.models import create_notification


class ForumQuestionListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            ForumQuestion.objects.select_related("author")
            .annotate(answers_count=Count("answers", distinct=True), upvotes=Count("votes", distinct=True))
            .all()
            .order_by("-created_at", "pk")
        )

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ForumQuestionCreateSerializer
        return ForumQuestionSerializer

    def create(self, request, *args, **kwargs):
        create_serializer = self.get_serializer(data=request.data)
        create_serializer.is_valid(raise_exception=True)
        question = create_serializer.save(author=request.user)
        question = self.get_queryset().get(pk=question.pk)
        response_serializer = ForumQuestionSerializer(
            question,
            context=self.get_serializer_context(),
        )
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class ForumQuestionVoteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, question_id):
        question = get_object_or_404(ForumQuestion, pk=question_id)
        vote, created = ForumQuestionVote.objects.get_or_create(
            question=question,
            user=request.user,
        )
        if not created:
            vote.delete()
        question = (
            ForumQuestion.objects.select_related("author")
            .annotate(answers_count=Count("answers", distinct=True), upvotes=Count("votes", distinct=True))
            .get(pk=question.pk)
        )
        serializer = ForumQuestionSerializer(question, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class ForumAnswerListCreateView(generics.ListCreateAPIView):
    serializer_class = ForumAnswerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_question(self):
        if not hasattr(self, "_question"):
            self._question = get_object_or_404(ForumQuestion, pk=self.kwargs["question_id"])
        return self._question

    def get_queryset(self):
        return (
            ForumAnswer.objects.filter(question=self.get_question())
            .select_related("author")
            .all()
            .order_by("-created_at", "pk")
        )

    def create(self, request, *args, **kwargs):
        question = self.get_question()
        serializer = self.get_serializer(
            data=request.data,
            context={**self.get_serializer_context(), "question": question},
        )
        serializer.is_valid(raise_exception=True)
        answer = serializer.save(question=question, author=request.user)
        if question.author_id != request.user.id:
            create_notification(
                user=question.author,
                title="Nouvelle réponse dans votre discussion",
                message=f"{request.user.username} a répondu à « {question.title} ».",
                target_tab="forum",
            )
        return Response(
            self.get_serializer(answer).data,
            status=status.HTTP_201_CREATED,
        )

    def perform_create(self, serializer):
        serializer.save(question=self.get_question(), author=self.request.user)

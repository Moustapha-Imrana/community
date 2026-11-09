from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ForumAnswer, ForumQuestion, ForumQuestionVote
from notifications.models import Notification


class ForumApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.author = user_model.objects.create_user(
            username="author",
            email="author@example.com",
            first_name="Aminata",
            last_name="Issa",
            city="Niamey",
            title="Développeuse",
        )
        self.other_user = user_model.objects.create_user(
            username="helper",
            email="helper@example.com",
        )
        self.questions_url = reverse("forum-question-list")

    def test_authenticated_user_can_create_and_list_questions(self):
        self.client.force_authenticate(user=self.author)
        payload = {
            "title": "  Question Django  ",
            "content": "  Comment utiliser les serializers ? ",
            "tags": ["Python", " Django ", "Python"],
        }

        create_response = self.client.post(self.questions_url, payload, format="json")

        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.data["title"], "Question Django")
        self.assertEqual(create_response.data["tags"], ["Python", "Django"])
        self.assertEqual(create_response.data["author_name"], "Aminata Issa")
        self.assertEqual(create_response.data["answers_count"], 0)
        self.assertEqual(create_response.data["upvotes"], 0)
        self.assertNotIn("email", create_response.data)

        list_response = self.client.get(self.questions_url)
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data["results"]), 1)

    def test_question_list_loads_vote_state_without_per_question_queries(self):
        for index in range(3):
            ForumQuestion.objects.create(
                author=self.author,
                title=f"Question {index}",
                content="Contenu",
            )
        self.client.force_authenticate(user=self.author)

        with self.assertNumQueries(2):
            response = self.client.get(self.questions_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 3)

    def test_question_list_exposes_next_page_when_results_exceed_page_size(self):
        for index in range(26):
            ForumQuestion.objects.create(
                author=self.author,
                title=f"Question paginée {index}",
                content="Contenu",
            )
        self.client.force_authenticate(user=self.author)

        first_page = self.client.get(self.questions_url)
        second_page = self.client.get(self.questions_url, {"page": 2})

        self.assertEqual(first_page.status_code, status.HTTP_200_OK)
        self.assertEqual(first_page.data["count"], 26)
        self.assertEqual(len(first_page.data["results"]), 25)
        self.assertIsNotNone(first_page.data["next"])
        self.assertEqual(second_page.status_code, status.HTTP_200_OK)
        self.assertEqual(len(second_page.data["results"]), 1)

    def test_anonymous_users_cannot_read_or_create_questions(self):
        self.assertEqual(self.client.get(self.questions_url).status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(
            self.client.post(
                self.questions_url,
                {"title": "Question", "content": "Contenu", "tags": []},
                format="json",
            ).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_question_vote_toggles_and_is_persisted(self):
        question = ForumQuestion.objects.create(
            author=self.author,
            title="Question",
            content="Contenu",
        )
        self.client.force_authenticate(user=self.other_user)
        url = reverse("forum-question-vote", args=[question.pk])

        first_response = self.client.post(url)
        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(first_response.data["upvotes"], 1)
        self.assertTrue(first_response.data["has_voted"])
        self.assertEqual(ForumQuestionVote.objects.count(), 1)

        second_response = self.client.post(url)
        self.assertEqual(second_response.data["upvotes"], 0)
        self.assertFalse(second_response.data["has_voted"])
        self.assertEqual(ForumQuestionVote.objects.count(), 0)

    def test_answers_are_created_and_listed_for_question(self):
        question = ForumQuestion.objects.create(
            author=self.author,
            title="Question",
            content="Contenu",
        )
        self.client.force_authenticate(user=self.other_user)
        url = reverse("forum-question-answers", args=[question.pk])

        create_response = self.client.post(url, {"content": "Une réponse utile."}, format="json")

        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.data["content"], "Une réponse utile.")
        self.assertEqual(create_response.data["author_name"], "helper")
        self.assertEqual(ForumAnswer.objects.filter(question=question).count(), 1)
        notification = Notification.objects.get(user=self.author)
        self.assertEqual(notification.target_tab, "forum")
        self.assertIn(question.title, notification.message)

        list_response = self.client.get(url)
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data["results"]), 1)
        self.assertIsNone(list_response.data["results"][0]["parent"])

    def test_user_can_reply_to_an_answer_and_answers_are_newest_first(self):
        question = ForumQuestion.objects.create(
            author=self.author,
            title="Question",
            content="Contenu",
        )
        self.client.force_authenticate(user=self.other_user)
        url = reverse("forum-question-answers", args=[question.pk])
        first_answer = ForumAnswer.objects.create(
            question=question,
            author=self.author,
            content="Première réponse",
        )

        reply_response = self.client.post(
            url,
            {"content": "Réponse à la réponse", "parent": str(first_answer.pk)},
            format="json",
        )

        self.assertEqual(reply_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(str(reply_response.data["parent"]), str(first_answer.pk))
        second_answer = ForumAnswer.objects.create(
            question=question,
            author=self.author,
            content="Réponse plus récente",
        )

        list_response = self.client.get(url)

        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [answer["id"] for answer in list_response.data["results"]],
            [str(second_answer.pk), reply_response.data["id"], str(first_answer.pk)],
        )

    def test_cannot_reply_to_answer_from_another_question(self):
        question = ForumQuestion.objects.create(
            author=self.author,
            title="Question",
            content="Contenu",
        )
        other_question = ForumQuestion.objects.create(
            author=self.author,
            title="Autre question",
            content="Autre contenu",
        )
        other_question_answer = ForumAnswer.objects.create(
            question=other_question,
            author=self.author,
            content="Réponse d'une autre discussion",
        )
        self.client.force_authenticate(user=self.other_user)
        url = reverse("forum-question-answers", args=[question.pk])

        response = self.client.post(
            url,
            {"content": "Réponse invalide", "parent": str(other_question_answer.pk)},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(ForumAnswer.objects.filter(question=question).count(), 0)

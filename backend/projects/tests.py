from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import CommunityProject, ProjectContribution
from notifications.models import Notification


class CommunityProjectApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.owner = user_model.objects.create_user(
            username="project-owner",
            email="owner@example.com",
        )
        self.member = user_model.objects.create_user(
            username="project-member",
            email="member@example.com",
        )
        self.other_member = user_model.objects.create_user(
            username="other-member",
            email="other@example.com",
        )
        self.project = self.create_project()
        self.projects_url = reverse("project-list")
        self.create_url = reverse("project-create")

    def create_project(self, **overrides):
        values = {
            "created_by": self.owner,
            "title": "Projet AgriTech",
            "slug": "projet-agritech",
            "tagline": "Des outils pour les producteurs.",
            "description": "Une plateforme d'information agricole.",
            "category": "AgriTech",
            "status": "En cours",
            "githubUrl": "https://github.com/example/agritech",
            "demoUrl": "",
            "techStack": ["Django", "React"],
            "leads": ["Aminata Issa"],
            "seekingSkills": ["Python"],
            "contributorsCount": 1,
            "needsContributors": True,
        }
        values.update(overrides)
        return CommunityProject.objects.create(**values)

    def project_payload(self, **overrides):
        payload = {
            "title": "Nouveau projet",
            "slug": "nouveau-projet",
            "tagline": "Une nouvelle idée.",
            "description": "Description du nouveau projet.",
            "category": "OpenSource",
            "status": "Idée",
            "githubUrl": "",
            "demoUrl": "",
            "techStack": ["Python"],
            "leads": ["Moussa Ali"],
            "seekingSkills": ["Django"],
            "contributorsCount": 1,
            "needsContributors": True,
        }
        payload.update(overrides)
        return payload

    def test_project_list_is_public_and_ordered_newest_first(self):
        newer_project = self.create_project(
            title="Projet plus récent",
            slug="projet-plus-recent",
        )

        response = self.client.get(self.projects_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [project["id"] for project in response.data["results"]],
            [str(newer_project.pk), str(self.project.pk)],
        )

    def test_project_list_can_filter_by_category_status_and_contributor_need(self):
        self.create_project(
            title="Projet sans recrutement",
            slug="projet-sans-recrutement",
            category="Santé",
            status="Prototype",
            needsContributors=False,
        )

        response = self.client.get(
            self.projects_url,
            {
                "category": "AgriTech",
                "status": "En cours",
                "needsContributors": "true",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["id"], str(self.project.pk))

    def test_project_list_uses_a_bounded_number_of_queries(self):
        self.create_project(slug="second-project")
        self.create_project(slug="third-project")

        with self.assertNumQueries(2):
            response = self.client.get(self.projects_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 3)

    def test_anonymous_user_can_read_project_detail(self):
        response = self.client.get(
            reverse("project-detail", kwargs={"id_project": self.project.pk})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], self.project.title)
        self.assertEqual(response.data["created_by_username"], self.owner.username)

    def test_anonymous_user_cannot_create_project(self):
        response = self.client.post(
            self.create_url,
            self.project_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(CommunityProject.objects.filter(slug="nouveau-projet").exists())

    def test_authenticated_user_can_create_project_as_its_owner(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.post(
            self.create_url,
            self.project_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        project = CommunityProject.objects.get(slug="nouveau-projet")
        self.assertEqual(project.created_by, self.member)
        self.assertEqual(response.data["created_by_username"], self.member.username)

    def test_only_project_owner_can_update_or_delete_project(self):
        detail_url = reverse("project-detail", kwargs={"id_project": self.project.pk})
        self.client.force_authenticate(user=self.member)

        update_response = self.client.patch(
            detail_url,
            {"title": "Titre modifié par un autre membre"},
            format="json",
        )
        delete_response = self.client.delete(detail_url)

        self.assertEqual(update_response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(delete_response.status_code, status.HTTP_403_FORBIDDEN)
        self.project.refresh_from_db()
        self.assertEqual(self.project.title, "Projet AgriTech")

    def test_project_owner_can_update_and_delete_project(self):
        self.client.force_authenticate(user=self.owner)
        detail_url = reverse("project-detail", kwargs={"id_project": self.project.pk})

        update_response = self.client.patch(
            detail_url,
            {"title": "Projet mis à jour"},
            format="json",
        )

        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.project.refresh_from_db()
        self.assertEqual(self.project.title, "Projet mis à jour")

        delete_response = self.client.delete(detail_url)

        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(CommunityProject.objects.filter(pk=self.project.pk).exists())


class ProjectContributionApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.owner = user_model.objects.create_user(
            username="contribution-owner",
            email="contribution-owner@example.com",
        )
        self.applicant = user_model.objects.create_user(
            username="contribution-applicant",
            email="applicant@example.com",
        )
        self.other_user = user_model.objects.create_user(
            username="contribution-other",
            email="other-contribution@example.com",
        )
        self.project = CommunityProject.objects.create(
            created_by=self.owner,
            title="Projet à rejoindre",
            slug="projet-a-rejoindre",
            tagline="Contribuez au projet.",
            description="Projet pour tester les candidatures.",
            category="OpenSource",
            status="En cours",
            techStack=["Django"],
            leads=["Owner"],
            seekingSkills=["Python"],
        )
        self.join_url = reverse("project-join", kwargs={"pk": self.project.pk})
        self.project_contributions_url = reverse(
            "project-contributions-list",
            kwargs={"pk": self.project.pk},
        )

    def test_anonymous_user_cannot_apply_to_project(self):
        response = self.client.post(
            self.join_url,
            {"message": "Je souhaite aider."},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(ProjectContribution.objects.exists())

    def test_authenticated_user_can_apply_and_see_own_contribution(self):
        self.client.force_authenticate(user=self.applicant)

        create_response = self.client.post(
            self.join_url,
            {"message": "Je peux contribuer en Python."},
            format="json",
        )
        list_response = self.client.get(reverse("my-contributions"))

        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.data["project_title"], self.project.title)
        self.assertEqual(create_response.data["username"], self.applicant.username)
        self.assertEqual(create_response.data["status"], "pending")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data["results"]), 1)
        self.assertEqual(
            list_response.data["results"][0]["id"],
            create_response.data["id"],
        )
        self.assertEqual(Notification.objects.filter(user=self.owner).count(), 1)
        self.assertEqual(Notification.objects.get(user=self.owner).target_tab, "projects")

    def test_user_cannot_submit_duplicate_project_application(self):
        ProjectContribution.objects.create(
            project=self.project,
            user=self.applicant,
            message="Première demande",
        )
        self.client.force_authenticate(user=self.applicant)

        response = self.client.post(
            self.join_url,
            {"message": "Deuxième demande"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            ProjectContribution.objects.filter(project=self.project, user=self.applicant).count(),
            1,
        )

    def test_only_project_owner_can_list_applications(self):
        contribution = ProjectContribution.objects.create(
            project=self.project,
            user=self.applicant,
            message="Demande de contribution",
        )
        self.client.force_authenticate(user=self.other_user)

        other_user_response = self.client.get(self.project_contributions_url)
        self.client.force_authenticate(user=self.owner)
        owner_response = self.client.get(self.project_contributions_url)

        self.assertEqual(other_user_response.status_code, status.HTTP_200_OK)
        self.assertEqual(other_user_response.data["results"], [])
        self.assertEqual(owner_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(owner_response.data["results"]), 1)
        self.assertEqual(
            owner_response.data["results"][0]["id"],
            str(contribution.pk),
        )

    def test_contribution_list_joins_project_and_user_in_one_query(self):
        ProjectContribution.objects.create(project=self.project, user=self.applicant)
        ProjectContribution.objects.create(project=self.project, user=self.other_user)
        self.client.force_authenticate(user=self.owner)

        with self.assertNumQueries(3):
            response = self.client.get(self.project_contributions_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 2)

    def test_only_project_owner_can_update_contribution_status(self):
        contribution = ProjectContribution.objects.create(
            project=self.project,
            user=self.applicant,
        )
        update_url = reverse("contribution-status-update", kwargs={"pk": contribution.pk})
        self.client.force_authenticate(user=self.other_user)

        forbidden_response = self.client.patch(
            update_url,
            {"status": "accepted"},
            format="json",
        )
        self.assertEqual(forbidden_response.status_code, status.HTTP_403_FORBIDDEN)
        contribution.refresh_from_db()
        self.assertEqual(contribution.status, "pending")

        self.client.force_authenticate(user=self.owner)
        accepted_response = self.client.patch(
            update_url,
            {"status": "accepted"},
            format="json",
        )

        self.assertEqual(accepted_response.status_code, status.HTTP_200_OK)
        contribution.refresh_from_db()
        self.assertEqual(contribution.status, "accepted")
        self.assertEqual(Notification.objects.filter(user=self.applicant).count(), 1)

    def test_owner_cannot_set_an_invalid_contribution_status(self):
        contribution = ProjectContribution.objects.create(
            project=self.project,
            user=self.applicant,
        )
        self.client.force_authenticate(user=self.owner)
        update_url = reverse("contribution-status-update", kwargs={"pk": contribution.pk})

        response = self.client.patch(
            update_url,
            {"status": "pending"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        contribution.refresh_from_db()
        self.assertEqual(contribution.status, "pending")

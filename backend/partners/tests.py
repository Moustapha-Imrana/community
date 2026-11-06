from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Partner, PartnerProposal


class PartnerApiTests(APITestCase):
    def setUp(self):
        self.published_partner = Partner.objects.create(
            name="Université de Niamey",
            partner_type=Partner.PartnerType.UNIVERSITY,
            city="Niamey",
            description="Partenaire pédagogique.",
            supported_poles=["Formations"],
            is_published=True,
        )
        Partner.objects.create(
            name="Partenaire non publié",
            partner_type=Partner.PartnerType.COMPANY,
            description="Non visible publiquement.",
        )

    def test_partner_list_only_returns_published_partners(self):
        response = self.client.get(reverse("partner-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            str(self.published_partner.id),
        )
        self.assertIsNone(response.data["results"][0]["logo"])

    def test_partner_proposal_is_saved(self):
        response = self.client.post(
            reverse("partner-proposal-create"),
            {
                "organization": "Entreprise Exemple",
                "partner_type": Partner.PartnerType.COMPANY,
                "public_description": "Soutient les formations.",
                "contact_name": "Amina Issa",
                "contact_email": "CONTACT@EXAMPLE.NE",
                "support_type": PartnerProposal.SupportType.VENUE,
                "details": "Mise à disposition d'une salle.",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        proposal = PartnerProposal.objects.get()
        self.assertEqual(proposal.organization, "Entreprise Exemple")
        self.assertEqual(proposal.contact_email, "contact@example.ne")
        self.assertEqual(proposal.status, PartnerProposal.Status.PENDING)
        self.assertEqual(Partner.objects.filter(is_published=True).count(), 1)

    def test_approval_publishes_partner_and_rejection_does_not(self):
        proposal = PartnerProposal.objects.create(
            organization="À approuver",
            partner_type=Partner.PartnerType.COMPANY,
            public_description="Description publique",
            contact_name="Amina Issa",
            contact_email="amina@example.ne",
            support_type=PartnerProposal.SupportType.VENUE,
        )

        self.assertTrue(proposal.approve())
        self.assertEqual(proposal.status, PartnerProposal.Status.APPROVED)
        self.assertEqual(proposal.approved_partner.name, "À approuver")
        self.assertEqual(
            list(Partner.objects.filter(is_published=True).values_list("name", flat=True)),
            ["Université de Niamey", "À approuver"],
        )
        self.assertFalse(proposal.approve())
        response = self.client.get(reverse("partner-list"))
        self.assertIn(
            "À approuver",
            [partner["name"] for partner in response.data["results"]],
        )

        rejected = PartnerProposal.objects.create(
            organization="À refuser",
            partner_type=Partner.PartnerType.COMPANY,
            public_description="Description publique",
            contact_name="Moussa Issa",
            contact_email="moussa@example.ne",
            support_type=PartnerProposal.SupportType.OTHER,
        )
        self.assertTrue(rejected.reject())
        self.assertEqual(rejected.status, PartnerProposal.Status.REJECTED)
        self.assertFalse(rejected.approved_partner)

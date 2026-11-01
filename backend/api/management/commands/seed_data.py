from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from events.models import CommunityEvent, EventRegistration
from forums.models import ForumAnswer, ForumQuestion, ForumQuestionVote
from news.models import NewsArticle
from partners.models import Partner, PartnerProposal
from polls.models import WorkshopPollOption, WorkshopTopicSuggestion
from projects.models import CommunityProject, ProjectContribution
from trainings.models import TrainingPathStep, TrainingResource


class Command(BaseCommand):
    help = "Ajoute des données de démonstration aux applications métier."

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.created_counts = {}
        self.existing_counts = {}

    def seed(self, model, lookup, defaults):
        instance, created = model.objects.get_or_create(**lookup, defaults=defaults)
        counts = self.created_counts if created else self.existing_counts
        label = model._meta.verbose_name
        counts[label] = counts.get(label, 0) + 1
        return instance

    def get_demo_user(self, username, email, first_name, last_name, **profile):
        user_model = get_user_model()
        user = user_model.objects.filter(username=username).first()
        if user:
            if user.is_active:
                raise CommandError(
                    f"Le nom de compte réservé {username!r} est déjà utilisé "
                    "par un compte actif."
                )
            self.existing_counts["compte de démonstration"] = (
                self.existing_counts.get("compte de démonstration", 0) + 1
            )
            return user

        user = user_model.objects.create_user(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name,
            is_active=False,
            **profile,
        )
        user.set_unusable_password()
        user.save(update_fields=["password", "is_active"])
        self.created_counts["compte de démonstration"] = (
            self.created_counts.get("compte de démonstration", 0) + 1
        )
        return user

    @transaction.atomic
    def handle(self, *args, **options):
        owner = self.get_demo_user(
            "seed-demo-coordinator",
            "coordinator@seed.invalid",
            "Aminata",
            "Issa",
            title="Coordinatrice communautaire",
            city="Niamey",
            bio="Compte inactif utilisé uniquement pour les contenus de démonstration.",
            skills="Python, Django",
        )
        contributor = self.get_demo_user(
            "seed-demo-contributor",
            "contributor@seed.invalid",
            "Moussa",
            "Ali",
            title="Développeur bénévole",
            city="Niamey",
            bio="Compte inactif utilisé uniquement pour les contenus de démonstration.",
            skills="React, Git",
        )

        event = self.seed(
            CommunityEvent,
            {"title": "Atelier de démonstration : Git & GitHub"},
            {
                "pole_id": 1,
                "pole_name": "Formation et partage de compétences",
                "category": "workshop",
                "summary": "Découvrir le travail collaboratif avec Git.",
                "description": "Atelier pratique de démonstration pour la communauté.",
                "prerequisites": "Aucun prérequis",
                "materials_provided": "Support de cours",
                "location": "Campus Numérique Francophone",
                "city": "Niamey",
                "date": timezone.localdate() + timedelta(days=14),
                "time": "09:00 - 12:00",
                "duration": "3 heures",
                "max_attendees": 30,
                "current_attendees": 1,
                "waiting_list_count": 0,
                "is_online": False,
                "meeting_link": "",
                "is_featured": True,
            },
        )
        self.seed(
            EventRegistration,
            {"event": event, "email": contributor.email},
            {
                "user": contributor,
                "name": f"{contributor.first_name} {contributor.last_name}",
                "phone": "",
            },
        )

        project = self.seed(
            CommunityProject,
            {"slug": "plateforme-agritech-demo"},
            {
                "created_by": owner,
                "title": "Plateforme AgriTech de démonstration",
                "tagline": "Des informations utiles aux producteurs.",
                "description": "Projet de démonstration pour présenter les initiatives de la communauté.",
                "category": "AgriTech",
                "status": "Prototype",
                "githubUrl": "",
                "demoUrl": "",
                "techStack": ["Django", "React"],
                "leads": [f"{owner.first_name} {owner.last_name}"],
                "seekingSkills": ["Python", "UX"],
                "contributorsCount": 1,
                "needsContributors": True,
            },
        )
        self.seed(
            ProjectContribution,
            {"project": project, "user": contributor},
            {
                "status": "pending",
                "message": "Demande de contribution de démonstration.",
            },
        )

        question = self.seed(
            ForumQuestion,
            {"title": "Comment contribuer à un projet communautaire ?"},
            {
                "author": owner,
                "content": "Quelles sont les étapes pour rejoindre un projet et proposer son aide ?",
                "tags": ["Communauté", "Projets"],
            },
        )
        self.seed(
            ForumAnswer,
            {"question": question, "author": contributor, "content": "Consultez le catalogue des projets et envoyez une demande de contribution."},
            {"parent": None},
        )
        self.seed(
            ForumQuestionVote,
            {"question": question, "user": contributor},
            {},
        )

        self.seed(
            Partner,
            {"name": "Espace Numérique de démonstration"},
            {
                "partner_type": Partner.PartnerType.COWORKING,
                "city": "Niamey",
                "description": "Partenaire fictif de démonstration, à remplacer par les partenaires réels.",
                "supported_poles": ["Formations", "Projets"],
                "website": "",
                "status": Partner.Status.IN_DISCUSSION,
                "is_published": True,
                "display_order": 999,
            },
        )
        self.seed(
            PartnerProposal,
            {"organization": "Organisation de démonstration"},
            {
                "partner_type": Partner.PartnerType.COMPANY,
                "city": "Niamey",
                "public_description": "Proposition fictive pour tester le workflow.",
                "website": "",
                "contact_name": "Contact de démonstration",
                "contact_email": "contact@seed.invalid",
                "support_type": PartnerProposal.SupportType.OTHER,
                "details": "Donnée de démonstration à remplacer.",
            },
        )

        self.seed(
            NewsArticle,
            {"slug": "bienvenue-dans-la-communaute-demo"},
            {
                "title": "Bienvenue dans la communauté",
                "excerpt": "Découvrez les espaces d’échange, de formation et de collaboration.",
                "content": "Cette actualité de démonstration peut être modifiée ou dépubliée depuis l’administration.",
                "author": "Équipe de démonstration",
                "author_role": "Coordination",
                "published_at": timezone.now(),
                "reading_minutes": 2,
                "category": NewsArticle.Category.ANNOUNCEMENT,
                "tags": ["Communauté", "Bienvenue"],
                "is_published": True,
            },
        )

        poll_options = [
            {
                "id": "poll-01",
                "title": "Docker & Déploiement en Production sur VPS économique (OVH / Hetzner)",
                "description": "Conteneuriser une application web avec Nginx et SSL sous connexion 4G instable.",
                "suggested_instructor": "Moussa Abdoulaye (DevOps)",
                "votes": 42,
            },
            {
                "id": "poll-02",
                "title": "Flutter Hors-Ligne : Créer des applications résilientes sans internet",
                "description": "Stockage SQLite local, synchronisation différée et optimisation batterie.",
                "suggested_instructor": "Fatima Mamane (Mobile)",
                "votes": 35,
            },
            {
                "id": "poll-03",
                "title": "React 19 & Next.js : Atteindre un LCP < 1.5s sur smartphone 3G",
                "description": "Composants serveurs, suppression des bundles lourds et PWA installable.",
                "suggested_instructor": "Aïchatou Seydou (Frontend)",
                "votes": 29,
            },
            {
                "id": "poll-04",
                "title": "Cybersécurité Pratique : Auditer et Sécuriser son serveur contre les attaques",
                "description": "Protection SSH par clés ED25519, Fail2Ban, audit des ports et scan de vulnérabilités.",
                "suggested_instructor": "Idrissa Oumarou (Sécurité)",
                "votes": 38,
            },
        ]
        for option in poll_options:
            self.seed(WorkshopPollOption, {"id": option["id"]}, option)
        self.seed(
            WorkshopTopicSuggestion,
            {
                "user": contributor,
                "topic": "Atelier de démonstration : bases de Python",
            },
            {},
        )

        # Les migrations initiales créent déjà les fiches et les étapes.
        # Cette commande les conserve et signale une erreur si elles manquent.
        required_resources = {"res-001", "res-002", "res-003"}
        missing_resources = required_resources - set(
            TrainingResource.objects.values_list("id", flat=True)
        )
        if missing_resources:
            raise RuntimeError(
                "Catalogue de formations incomplet. Vérifiez les migrations : "
                + ", ".join(sorted(missing_resources))
            )
        self.existing_counts["support de formation"] = len(required_resources)

        required_steps = set(range(1, 7))
        existing_steps = set(
            TrainingPathStep.objects.filter(step_number__in=required_steps)
            .values_list("step_number", flat=True)
        )
        missing_steps = required_steps - existing_steps
        if missing_steps:
            raise RuntimeError(
                "Parcours de formation incomplet. Vérifiez les migrations : "
                + ", ".join(str(step) for step in sorted(missing_steps))
            )
        self.existing_counts["étape du parcours débutant"] = len(required_steps)

        for label in sorted(set(self.created_counts) | set(self.existing_counts)):
            self.stdout.write(
                f"{label} : {self.created_counts.get(label, 0)} créé(s), "
                f"{self.existing_counts.get(label, 0)} déjà présent(s)"
            )
        self.stdout.write(self.style.SUCCESS("Données de démonstration prêtes."))

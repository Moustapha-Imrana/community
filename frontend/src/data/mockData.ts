import {
  CommunityEvent,
  UserProfile,
  CommunityProject,
  Partner,
  NewsArticle,
  TrainingResource,
  WorkshopBudget,
  ForumQuestion,
  WorkshopPollOption
} from '../types';

export const INITIAL_EVENTS: CommunityEvent[] = [
  {
    id: 'evt-001',
    title: 'Atelier Mensuel #01 : Maîtriser Git & GitHub en équipe',
    poleId: 1,
    poleName: 'Formation et partage de compétences',
    category: 'workshop',
    summary: 'Atelier pratique de 3h : configuration SSH, branches git-flow, gestion des conflits et premier pull request sur un projet nigérien.',
    description: `Rejoignez-nous pour le premier grand atelier technique de La Cellule à Niamey ! Vous apprendrez les bonnes pratiques industrielles du travail collaboratif avec Git.
    
Au programme :
1. Les fondamentaux que tout développeur doit maîtriser (commits atomiques, staging)
2. Workflow d'équipe : Git Flow, feature branches et pull requests
3. Résolution pas-à-pas d'un conflit de fusion complexe
4. Mini-projet collaboratif en direct par binômes
    
Tous niveaux acceptés. Venez avec votre ordinateur portable si possible (sinon possibilité de binômage sur place).`,
    location: 'Campus Numérique Francophone (CNF) - Université Abdou Moumouni (UAM)',
    city: 'Niamey',
    date: '2026-10-24',
    time: '09:00 - 12:30',
    duration: '3h30',
    maxAttendees: 35,
    currentAttendees: 28,
    waitingListCount: 0,
    isOnline: false,
    speakers: [
      { name: 'Moussa Abdoulaye', role: 'DevOps & Cloud Engineer', companyOrSchool: 'Alumnus UAM / Consultant' },
      { name: 'Aïchatou Seydou', role: 'Lead Frontend Developer', companyOrSchool: 'Sahel Innov Hub' }
    ],
    prerequisites: ['Avoir installé Git sur son ordinateur (ou suivre le guide d’installation rapide)', 'Avoir un compte GitHub actif'],
    materialsProvided: ['Connexion Wi-Fi 4G de secours', 'Rallonges multiprises', 'Fiches mémo Git au format papier et PDF', 'Rafraîchissements'],
    isFeatured: true
  },
  {
    id: 'evt-002',
    title: 'La Cellule Challenge 2026 : 48h Hackathon Solutions Locales',
    poleId: 3,
    poleName: 'Concours et innovation',
    category: 'hackathon',
    summary: '48h de code intensif en équipe pour concevoir des prototypes numériques à fort impact : Agriculture, Santé, Éducation et Services Publics.',
    description: `Le défi phare de l'année pour la communauté tech nigérienne ! Durant 48 heures non-stop (avec espace repos et connexion continue), 20 équipes de 4 développeurs, designers et spécialistes métier relèvent des défis concrets du Niger :
    
Thématiques 2026 :
- AgriTech : Prévision des cours des céréales et alerte sécheresse par SMS/USSD
- Santé : Dossier carnet de santé maternel hors-ligne pour zones à connectivité instable
- Éducation : Plateforme d'exercices scolaires ultra-légère accessible sur smartphone 3G
- Transports & Villes : Cartographie collaborative des lignes de taxi et bus fada
    
Prix à la clé : Matériel informatique, hébergement cloud offert 1 an et accompagnement vers l'incubation locale.`,
    location: 'Maison de la Jeunesse et de la Culture (MJC) Djado Sekou',
    city: 'Niamey',
    date: '2026-11-14',
    time: 'Vendredi 18:00 au Dimanche 18:00',
    duration: '48 heures',
    maxAttendees: 80,
    currentAttendees: 64,
    waitingListCount: 0,
    isOnline: false,
    speakers: [
      { name: 'Comité d’Organisation La Cellule', role: 'Mentors techniques & Jury', companyOrSchool: 'La Cellule Niger' }
    ],
    prerequisites: ['Inscription par équipe de 3 à 5 personnes ou en individuel pour constitution sur place', 'Motivation à construire du concret'],
    materialsProvided: ['Connexion fibre haut débit + liaison 4G secours', 'Alimentation secourue par groupe électrogène', 'Repas et rafraîchissements', 'Mentorat technique 24h/24'],
    isFeatured: true
  },
  {
    id: 'evt-003',
    title: 'La Cellule Connect #01 : Apéro Tech & Talk Freelance',
    poleId: 5,
    poleName: 'Détente, cohésion et réseautage',
    category: 'networking',
    summary: 'Soirée informelle d’échange entre informaticiens : réussir ses missions en freelance international depuis le Niger sans tracas bancaires.',
    description: `Un moment convivial pour briser l'isolement du travailleur tech au Niger, partager un jus de bissap ou un thé shai, échanger sur les réalités du marché et créer des liens durables.
    
Mini-talk de 20 minutes : « Comment facturer et être payé légalement par des clients étrangers quand on réside à Niamey ou Zinder (Wise, Payoneer, comptes locaux, cryptos stables) » suivi d'un débat ouvert et d'une session de networking libre.`,
    location: 'Café Tech & Coworking Plateau',
    city: 'Niamey',
    date: '2026-11-28',
    time: '17:30 - 20:30',
    duration: '3h',
    maxAttendees: 40,
    currentAttendees: 40,
    waitingListCount: 6,
    isOnline: false,
    speakers: [
      { name: 'Idrissa Oumarou', role: 'Full Stack Freelancer (Upwork Top Rated)', companyOrSchool: 'Indépendant' }
    ],
    prerequisites: ['Aucun prérequis, ouvert à tous les passionnés et professionnels'],
    materialsProvided: ['Rafraîchissements et thé traditionnel', 'Tableau d’échanges de contacts'],
    isFeatured: false
  },
  {
    id: 'evt-004',
    title: 'Conférence : Déployer et superviser un backend en Afrique de l’Ouest',
    poleId: 2,
    poleName: 'Conférences et rencontres professionnelles',
    category: 'conference',
    summary: 'Latence, CDN, délestage de serveurs, Cloudflare et optimisation de bande passante : les secrets des architectures résilientes.',
    description: `Comment concevoir des architectures web qui répondent en moins de 200 ms même lorsque l'utilisateur se trouve sur un smartphone d'entrée de gamme à Maradi avec un débit instable ?
    
Points abordés :
- Stratégies de mise en cache multi-niveaux (Redis, HTTP cache-control, CDN edge)
- Pourquoi et comment limiter la taille du JS initial sous 100 Ko
- Architecture hors-ligne et résilience réseau avec Service Workers
- Cas pratique : la stack Django REST + Next.js sous Docker`,
    location: 'Amphithéâtre Idriss Alaoma, Faculté des Sciences & Techniques (FAST / UAM)',
    city: 'Niamey',
    date: '2026-12-05',
    time: '10:00 - 13:00',
    duration: '3h',
    maxAttendees: 100,
    currentAttendees: 45,
    waitingListCount: 0,
    isOnline: true,
    meetingLink: 'https://meet.jit.si/LaCelluleNigerConfArchitecture',
    speakers: [
      { name: 'Dr. Mahamadou Garba', role: 'Enseignant-chercheur en Réseaux & Systèmes', companyOrSchool: 'FAST / UAM' },
      { name: 'Hamani Sani', role: 'Architecte Solutions Télécoms', companyOrSchool: 'Tech West Africa' }
    ],
    prerequisites: ['Notions de base en architecture client-serveur et protocoles HTTP/DNS'],
    materialsProvided: ['Support de présentation PDF', 'Enregistrement vidéo mis à disposition', 'Attestation de participation'],
    isFeatured: false
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-001',
    firstName: 'Ibrahim',
    lastName: 'Salifou',
    email: 'ibrahim.salifou@lacellule.ne',
    phone: '+227 96 12 34 56',
    city: 'Niamey',
    title: 'Développeur Full Stack (Django / React)',
    bio: 'Passionné d’architectures web légères et d’open-source. Membre actif du pôle Projets & Insertion.',
    skills: ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'Tailwind CSS'],
    githubUrl: 'https://github.com/isalifou-ne',
    linkedinUrl: 'https://linkedin.com/in/ibrahimsalifou',
    role: 'member',
    status: 'active',
    isInTalentDirectory: true,
    joinedAt: '2026-09-01',
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: true,
      firstProjectSubmitted: true,
      mentorRole: false
    }
  },
  {
    id: 'usr-002',
    firstName: 'Aïchatou',
    lastName: 'Seydou',
    email: 'aichatou.seydou@lacellule.ne',
    phone: '+227 90 22 44 66',
    city: 'Niamey',
    title: 'Ingénieure Frontend & UI/UX Designer',
    bio: 'Focalisée sur l’accessibilité mobile pour le Sahel et mentor du programme Femmes dans la Tech.',
    skills: ['React', 'Next.js', 'Figma', 'TypeScript', 'PWA', 'Tailwind CSS'],
    githubUrl: 'https://github.com/aichatou-tech',
    linkedinUrl: 'https://linkedin.com/in/aichatouseydou',
    role: 'mentor',
    status: 'mentor',
    isInTalentDirectory: true,
    joinedAt: '2026-08-15',
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: true,
      firstProjectSubmitted: true,
      mentorRole: true
    }
  },
  {
    id: 'usr-003',
    firstName: 'Moussa',
    lastName: 'Abdoulaye',
    email: 'moussa.abdoulaye@lacellule.ne',
    phone: '+227 91 33 55 77',
    city: 'Niamey',
    title: 'DevOps & Administrateur Systèmes Linux',
    bio: 'Spécialiste de la résilience infra sous conditions de bande passante instable. Co-fondateur provisoire.',
    skills: ['Linux', 'Docker', 'Kubernetes', 'CI/CD', 'Bash', 'PostgreSQL', 'Nginx'],
    githubUrl: 'https://github.com/moussa-infra',
    linkedinUrl: 'https://linkedin.com/in/moussaabdoulaye',
    role: 'founder',
    status: 'active',
    isInTalentDirectory: true,
    joinedAt: '2026-08-01',
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: true,
      firstProjectSubmitted: true,
      mentorRole: true
    }
  },
  {
    id: 'usr-004',
    firstName: 'Fatima',
    lastName: 'Mamane',
    email: 'fatima.mamane@lacellule.ne',
    phone: '+227 98 44 66 88',
    city: 'Zinder',
    title: 'Développeuse Mobile Flutter & Python',
    bio: 'Étudiante en génie logiciel à Zinder, passionnée par les applications de santé hors-ligne.',
    skills: ['Flutter', 'Dart', 'Python', 'SQLite', 'Firebase'],
    githubUrl: 'https://github.com/fatima-m-dev',
    role: 'member',
    status: 'active',
    isInTalentDirectory: true,
    joinedAt: '2026-09-12',
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: false,
      firstProjectSubmitted: true,
      mentorRole: false
    }
  },
  {
    id: 'usr-005',
    firstName: 'Boubacar',
    lastName: 'Hassane',
    email: 'boubacar.hassane@lacellule.ne',
    phone: '+227 89 55 77 99',
    city: 'Maradi',
    title: 'Analyste Données & Développeur Backend',
    bio: 'Travaille sur l’analyse des données agrométéorologiques au Sahel.',
    skills: ['Python', 'Pandas', 'FastAPI', 'PostgreSQL', 'SQL'],
    githubUrl: 'https://github.com/boubacar-h',
    role: 'member',
    status: 'active',
    isInTalentDirectory: true,
    joinedAt: '2026-09-20',
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: true,
      firstProjectSubmitted: false,
      mentorRole: false
    }
  },
  {
    id: 'usr-006',
    firstName: 'Nafissatou',
    lastName: 'Kindo',
    email: 'nafissatou.k@gmail.com',
    phone: '+227 92 11 22 33',
    city: 'Tahoua',
    title: 'Étudiante en Informatique de Gestion',
    bio: 'Nouvelle arrivante désireuse d’apprendre Git et le développement web moderne.',
    skills: ['HTML/CSS', 'JavaScript basique', 'Algorithmique', 'PHP'],
    role: 'member',
    status: 'pending',
    isInTalentDirectory: false,
    joinedAt: '2026-10-18',
    completedSteps: {
      registered: true,
      validated: false,
      firstWorkshopAttended: false,
      firstProjectSubmitted: false,
      mentorRole: false
    }
  }
];

export const INITIAL_PROJECTS: CommunityProject[] = [
  {
    id: 'prj-001',
    title: 'Plateforme Web La Cellule',
    slug: 'la-cellule-platform',
    tagline: 'Le portail open-source de la communauté des informaticiens du Niger.',
    description: 'Architecture ultra-performante et légère (budget de bande passante strict < 100 Ko initial, PWA hors-ligne, backend Django REST, base PostgreSQL). Répertoire commun pour les événements, talents et formations.',
    category: 'OpenSource',
    status: 'En cours',
    githubUrl: 'https://github.com/lacellule-niger/lacellule-web',
    demoUrl: 'https://lacellule.ne',
    techStack: ['Django REST Framework', 'React 19', 'Tailwind CSS', 'PostgreSQL', 'Redis', 'Docker'],
    contributorsCount: 8,
    leads: ['Moussa Abdoulaye', 'Aïchatou Seydou'],
    needsContributors: true,
    seekingSkills: ['Django REST', 'React TypeScript', 'Tests Pytest', 'Traduction Haoussa/Zarma']
  },
  {
    id: 'prj-002',
    title: 'Kayan Sauki — Prix du Marché Sahélien',
    slug: 'kayan-sauki',
    tagline: 'Observatoire participatif des prix des denrées alimentaires à Niamey, Maradi et Zinder.',
    description: 'Application web et interface SMS/USSD permettant aux ménages et commerçants de suivre le cours des céréales (mil, sorgho, maïs, niébé) pour éviter la spéculation et favoriser la transparence.',
    category: 'AgriTech',
    status: 'Prototype',
    githubUrl: 'https://github.com/lacellule-niger/kayan-sauki',
    techStack: ['Python', 'FastAPI', 'SMS Gateway Kannel', 'SQLite / PostgreSQL', 'Leaflet JS'],
    contributorsCount: 5,
    leads: ['Boubacar Hassane', 'Ibrahim Salifou'],
    needsContributors: true,
    seekingSkills: ['Intégration SMS / GSM Modem', 'Data Scraping', 'UI Mobile simple']
  },
  {
    id: 'prj-003',
    title: 'SanteNiger — Carnet Médical Résilient',
    slug: 'sante-niger',
    tagline: 'Carnet de vaccination et antécédents médicaux hors-ligne avec synchronisation chiffrée.',
    description: 'Projet conçu pour les centres de santé de brousse (CSI) souvent privés d’électricité et de réseau. Permet la saisie des fiches enfants sans connexion, avec synchronisation par clé USB ou dès le retour du signal.',
    category: 'Santé',
    status: 'Idée',
    githubUrl: 'https://github.com/lacellule-niger/sante-niger-offline',
    techStack: ['Flutter', 'CRDTs (Conflict-free Data Types)', 'SQLite', 'Node.js sync server'],
    contributorsCount: 3,
    leads: ['Fatima Mamane'],
    needsContributors: true,
    seekingSkills: ['Flutter / Dart', 'Chiffrement de données médicales', 'Ergonomie soignants']
  }
];

export const INITIAL_PARTNERS: Partner[] = [
  {
    id: 'part-001',
    name: 'Campus Numérique Francophone de Niamey (CNF / AUF)',
    type: 'Université / École',
    city: 'Niamey (Campus UAM)',
    logo: 'AUF',
    description: 'Mise à disposition gracieuse de salles climatisées équipées et de connexion haut débit pour les ateliers mensuels du Pôle 1.',
    supportedPoles: ['Pôle 1 : Formations', 'Pôle 2 : Conférences'],
    status: 'confirmed'
  },
  {
    id: 'part-002',
    name: 'Université Abdou Moumouni (FAST & IUT)',
    type: 'Université / École',
    city: 'Niamey',
    logo: 'UAM',
    description: 'Partenariat pédagogique, relais d’information auprès des promotions de licence et master informatique, accueil des hackathons.',
    supportedPoles: ['Pôle 3 : Concours & Innovation', 'Pôle 6 : Insertion professionnelle'],
    status: 'confirmed'
  },
  {
    id: 'part-003',
    name: 'Sahel Innov & Hubs Partenaires',
    type: 'Espace Coworking',
    city: 'Niamey',
    logo: 'HUB',
    description: 'Accompagnement des lauréats des challenges vers l’incubation, prêt ponctuel d’espaces pour La Cellule Connect.',
    supportedPoles: ['Pôle 4 : Opportunités', 'Pôle 5 : Détente & Réseautage'],
    status: 'confirmed'
  },
  {
    id: 'part-004',
    name: 'Opérateurs Télécoms & Fournisseurs d’Accès (En discussion)',
    type: 'Entreprise',
    city: 'Niamey',
    logo: 'TELCO',
    description: 'Négociation d’un forfait data sponsorisé pour les participants actifs et d’un hébergement local en datacenter.',
    supportedPoles: ['Pôle 4 : Partenariats', 'Pôle 1 : Formations'],
    status: 'in_discussion'
  }
];

export const INITIAL_TRAINING_RESOURCES: TrainingResource[] = [
  {
    id: 'res-001',
    title: 'Le Guide du Développeur Nigérien : Installer et Configurer Linux (Ubuntu / Debian)',
    category: 'linux',
    level: 'Débutant',
    summary: 'Guide pas-à-pas pour transformer n’importe quel PC modeste en station de développement réactive avec double boot sans risque.',
    durationMinutes: 45,
    instructor: 'Moussa Abdoulaye',
    downloadSizeKb: 34,
    tags: ['Linux', 'Ubuntu', 'Dual Boot', 'Ligne de commande'],
    contentMarkdown: `# Guide Pratique : Linux pour l'Informaticien au Niger

Pourquoi Linux est incontournable dans notre contexte :
- **Légèreté absolue** : Redonne vie à un PC doté de 4 Go de RAM là où Windows 11 sature.
- **Zéro coût de licence** : 100% légal, gratuit et open source.
- **Environnement de production identique** : 98% des serveurs web mondiaux tournent sous Linux.

## 1. Télécharger l'image ISO
Privilégier Ubuntu 24.04 LTS ou Debian 12 avec environnement XFCE pour les machines légères.

## 2. Créer sa clé USB bootable
Utiliser Ventoy ou Rufus.

## 3. Les 10 commandes vitales du terminal :
\`\`\`bash
# Mettre à jour son système
sudo apt update && sudo apt upgrade -y

# Installer les outils de base
sudo apt install -y build-essential git curl zsh tmux
\`\`\`
`
  },
  {
    id: 'res-002',
    title: 'Fiche Mémo Git : Travailler en Équipe sans Peur des Conflits',
    category: 'git',
    level: 'Débutant',
    summary: 'Les commandes fondamentales, les conventions de messages de commit (Conventional Commits) et le workflow de feature branch.',
    durationMinutes: 30,
    instructor: 'Aïchatou Seydou',
    downloadSizeKb: 18,
    tags: ['Git', 'GitHub', 'Teamwork', 'Bonnes pratiques'],
    contentMarkdown: `# Fiche Mémo Git — La Cellule Niger

## Configuration initiale
\`\`\`bash
git config --global user.name "Prénom Nom"
git config --global user.email "ton.email@domaine.com"
git config --global init.defaultBranch main
\`\`\`

## Routine quotidienne
\`\`\`bash
# 1. Se synchroniser avec le dépôt distant
git checkout main
git pull origin main

# 2. Créer sa branche de travail
git checkout -b feature/nom-de-la-fonctionnalite

# 3. Travailler, tester, puis commiter
git add .
git commit -m "feat(auth): ajout de la validation par token JWT"

# 4. Envoyer sa branche et créer la Pull Request
git push -u origin feature/nom-de-la-fonctionnalite
\`\`\`
`
  },
  {
    id: 'res-003',
    title: 'Concevoir des APIs REST Ultra-Légères avec Django REST Framework',
    category: 'python',
    level: 'Intermédiaire',
    summary: 'Comment structurer ses serializers, éviter les requêtes N+1 et implémenter la pagination par curseur pour économiser la bande passante.',
    durationMinutes: 60,
    instructor: 'Ibrahim Salifou',
    downloadSizeKb: 45,
    tags: ['Django', 'DRF', 'PostgreSQL', 'Performance', 'Cache'],
    contentMarkdown: `# DRF Haute Performance pour le Sahel

Dans des pays où 1 Go de données mobiles a un coût non négligeable pour un étudiant, chaque octet compte.

## 1. Bannir le problème N+1
\`\`\`python
# MAUVAIS (déclenche 1 requête par événement pour récupérer le créateur)
events = Event.objects.all()

# BON (une seule requête avec jointure SQL)
events = Event.objects.select_related('creator', 'pole').prefetch_related('speakers')
\`\`\`

## 2. Limiter la taille des payloads
Ne jamais renvoyer des champs lourds (comme le texte markdown complet d'un article) dans une liste. Utiliser des serializers distincts :
- \`EventListSerializer\` (champs légers : id, title, date, location, currentAttendees)
- \`EventDetailSerializer\` (description complète, liste d'intervenants, logistique)
`
  }
];

export const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'news-001',
    title: 'Lancement officiel de LA CELLULE : La communauté tech nigérienne s’organise !',
    slug: 'lancement-officiel-la-cellule',
    excerpt: 'Face aux défis de l’insertion des jeunes diplômés et au besoin croissant de compétences pratiques, informaticiens et passionnés créent La Cellule à Niamey.',
    content: `C'est dans une ambiance enthousiaste qu'a été annoncé le lancement de **LA CELLULE**, Communauté des Informaticiens du Niger.

Portée par un collectif bénévole d'étudiants, d'ingénieurs et de professionnels du numérique, l'initiative repose sur une formule simple mais puissante : **« Apprendre. Partager. Innover. »**

L'objectif premier est de combler le fossé souvent constaté entre la formation théorique académique et les exigences concrètes des entreprises tech modernes. Le calendrier du premier trimestre 2026 prévoit déjà quatre ateliers pratiques gratuits, un cycle de conférences et le lancement de la première édition du « La Cellule Challenge ».

Toute personne passionnée par le code, l'infrastructure, le design ou les technologies de l'information est chaleureusement invitée à rejoindre la cellule. L'adhésion est gratuite et ouverte à tous les niveaux.`,
    author: 'Bureau Provisoire',
    authorRole: 'Coordination Générale',
    publishedAt: '2026-10-15',
    readTime: '3 min',
    category: 'Annonce',
    tags: ['Communauté', 'Niamey', 'Lancement', 'Jeunesse']
  },
  {
    id: 'news-002',
    title: 'Pourquoi et comment nous concevons une plateforme web pour connexion 3G instable',
    slug: 'pourquoi-plateforme-legere-sahel',
    excerpt: 'Découvrez les choix d’architecture radicaux adoptés par notre équipe : moins de 100 Ko de JS initial, mise en cache agressive et PWA hors-ligne.',
    content: `Au Niger, naviguer sur le web mobile est souvent une épreuve : forfaits data limités, réseaux 3G parfois saturés en heures de pointe, téléphones d'entrée de gamme dotés de processeurs modestes.

Construire un site web classique pesant 3 Mo de scripts JavaScript et bourré d'animations inutiles serait une contradiction directe avec notre mission d'inclusion.

C'est pourquoi La Cellule s'impose un **budget de performance non négociable** :
- **Taille de script** : Moins de 100 Ko gzip pour la charge initiale.
- **Rendu efficace** : Composants optimisés, polices système ou uniques légères, aucune dépendance lourde superflue.
- **PWA installable** : Le site fonctionne hors-ligne. Une fois visitée, la liste des ateliers et des fiches mémo reste consultable sans internet.
- **Mode Plein Soleil** : Contraste adapté pour lire son écran sous 42°C sans forcer la luminosité au détriment de la batterie.`,
    author: 'Moussa Abdoulaye & Aïchatou Seydou',
    authorRole: 'Pôle Technique',
    publishedAt: '2026-10-18',
    readTime: '4 min',
    category: 'Tutoriel',
    tags: ['Performance', 'Sahel', 'PWA', 'GreenIT']
  }
];

export const INITIAL_WORKSHOP_BUDGET: WorkshopBudget = {
  venueRentFcta: 0, // Gratuit grâce au partenariat CNF / Université
  internet4GDataFcfa: 15000, // Recharges data 4G Airtel / Zamani pour routeur secours
  generatorFuelFcfa: 12000, // 15 litres carburant pour groupe électrogène (sécurité délestage)
  printBadgesAndSheetsFcfa: 6000, // Fiches mémo + feuilles d'émargement
  refreshmentsAndWaterFcfa: 25000, // Eau minérale fraîche (bidons/sachets scellés) et collations
  miscellaneousFcfa: 7000, // Câblage, scotch, marqueurs tableau
  expectedAttendees: 35
};

export const INITIAL_FORUM_QUESTIONS: ForumQuestion[] = [
  {
    id: 'faq-001',
    title: 'Comment installer un environnement Docker propre sur PC modeste (4 Go RAM) sous Ubuntu ?',
    authorName: 'Saley Harouna',
    authorCity: 'Niamey (UAM)',
    authorRole: 'Étudiant L3 Info',
    date: '2026-10-18',
    content: 'Bonjour la commu ! Mon PC portable n’a que 4 Go de mémoire RAM. Quand je lance Docker Desktop ou trop de conteneurs, mon système gèle complètement. Quelles sont les optimisations pour limiter la mémoire vive sous Linux ?',
    answersCount: 7,
    upvotes: 14,
    isResolved: true,
    tags: ['Docker', 'Linux', 'Optimisation', 'Ubuntu']
  },
  {
    id: 'faq-002',
    title: 'Quel forfait / modem 4G choisir à Niamey pour télétravailler le soir sans coupures ?',
    authorName: 'Ousmane Dan Baba',
    authorCity: 'Niamey (Yantala)',
    authorRole: 'Développeur Freelance',
    date: '2026-10-17',
    content: 'Je bosse en freelance avec des clients distants. À partir de 19h dans mon quartier, le réseau sature. Quels sont vos retours d’expérience entre Zamani, Airtel et Moov ? Utilisez-vous une antenne 4G externe ?',
    answersCount: 11,
    upvotes: 19,
    isResolved: false,
    tags: ['Connexion', '4G', 'Sahel', 'Télétravail']
  },
  {
    id: 'faq-003',
    title: 'Recevoir ses paiements Upwork / clients internationaux au Niger : quelles solutions légales ?',
    authorName: 'Idrissa Oumarou',
    authorCity: 'Niamey',
    authorRole: 'Mentor La Cellule',
    date: '2026-10-14',
    content: 'Guide récapitulatif des méthodes testées par les membres : Payoneer avec carte physique Mastercard, virement bancaire SWIFT vers banques locales (BIA, BOA, Coris) et passerelles de devises. Retours et astuces sur les frais.',
    answersCount: 16,
    upvotes: 28,
    isResolved: true,
    tags: ['Freelance', 'Paiement', 'International', 'Banque']
  },
  {
    id: 'faq-004',
    title: 'Mémoire de fin d’études : quels sujets privilégier pour un impact réel sur l’économie nigérienne ?',
    authorName: 'Amina Zakaria',
    authorCity: 'Zinder',
    authorRole: 'Étudiante Master',
    date: '2026-10-12',
    content: 'Je commence mon mémoire de fin d’études. Je souhaite développer un projet utile pour notre pays plutôt qu’une énième application de gestion d’hôtel théorique. Avez-vous des pistes en AgriTech ou Santé rurale ?',
    answersCount: 8,
    upvotes: 21,
    isResolved: true,
    tags: ['Université', 'AgriTech', 'Santé']
  }
];

export const INITIAL_WORKSHOP_POLL: WorkshopPollOption[] = [
  {
    id: 'poll-01',
    title: 'Docker & Déploiement en Production sur VPS économique (OVH / Hetzner)',
    description: 'Conteneuriser une application web avec Nginx et SSL sous connexion 4G instable.',
    suggestedInstructor: 'Moussa Abdoulaye (DevOps)',
    votes: 42
  },
  {
    id: 'poll-02',
    title: 'Flutter Hors-Ligne : Créer des applications résilientes sans internet',
    description: 'Stockage SQLite local, synchronisation différée et optimisation batterie.',
    suggestedInstructor: 'Fatima Mamane (Mobile)',
    votes: 35
  },
  {
    id: 'poll-03',
    title: 'React 19 & Next.js : Atteindre un LCP < 1.5s sur smartphone 3G',
    description: 'Composants serveurs, suppression des bundles lourds et PWA installable.',
    suggestedInstructor: 'Aïchatou Seydou (Frontend)',
    votes: 29
  },
  {
    id: 'poll-04',
    title: 'Cybersécurité Pratique : Auditer et Sécuriser son serveur contre les attaques',
    description: 'Protection SSH par clés ED25519, Fail2Ban, audit des ports et scan de vulnérabilités.',
    suggestedInstructor: 'Idrissa Oumarou (Sécurité)',
    votes: 38
  }
];

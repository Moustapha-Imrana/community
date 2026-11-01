# La Cellule — Communauté des Informaticiens du Niger

Le dépôt contient deux applications suivies ensemble avec Git :

- `frontend/` : interface React, TypeScript et Vite.
- `backend/` : API Django REST, authentification, données communautaires et administration.

Le frontend communique avec l’API du backend. Le sondage d’atelier, ses votes et
les suggestions de sujets sont persistés en base de données. Le catalogue des
formations, le parcours débutant et les notifications du compte sont également
gérés par le backend.

## Notifications

Les notifications sont personnelles et persistées. Une notification est créée
lorsqu’un membre s’inscrit à un événement, reçoit une réponse à une discussion,
ou reçoit une demande/réponse concernant une contribution à un projet.

- `GET /api/v1/notifications/` : liste les notifications du compte connecté.
- `POST /api/v1/notifications/<uuid>/read/` : marque une notification personnelle comme lue.
- `POST /api/v1/notifications/read-all/` : marque toutes les notifications personnelles comme lues.

Le tableau de bord actualise les notifications périodiquement. Le compteur du
sidebar distingue les nouveautés par rubrique et la cloche du topbar affiche la
liste, l’état de lecture et les liens vers les pages concernées.

## Prérequis

Pour un lancement local :

- Git
- Node.js 22 ou version compatible avec Vite 8, avec npm
- Python 3.12 ou version compatible avec Django 6

Pour le lancement conteneurisé, Docker Engine avec le plugin Docker Compose suffit.

## Récupérer le projet

```sh
git clone <URL_DU_DEPOT>
cd community
```

Remplacez `<URL_DU_DEPOT>` par l’URL Git du dépôt.

## Lancer le frontend en local

Dans un premier terminal, depuis la racine du dépôt :

```sh
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Vite affiche l’adresse locale dans le terminal. Par défaut, le site est disponible
sur <http://localhost:3000>.

Commandes frontend utiles, à lancer depuis `frontend/` :

```sh
npm run lint    # Vérification TypeScript
npm run build   # Build de production dans frontend/dist/
npm run preview # Prévisualiser le build
```

## Lancer le backend Django en local

Dans un second terminal, depuis la racine :

```sh
cd backend
python3.12 -m venv .venv
```

Activez ensuite l’environnement virtuel.

Linux/macOS :

```sh
source .venv/bin/activate
```

Windows PowerShell :

```powershell
.\.venv\Scripts\Activate.ps1
```

Installez les dépendances et préparez la base SQLite :

```sh
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
```

`seed_data` ajoute des données de démonstration pour les comptes, événements,
projets, forum, partenaires, actualités et sondage. Les formations sont alimentées
par leurs migrations. La commande peut être relancée sans créer de doublons et
n’écrase pas les données déjà présentes. Ses comptes de démonstration sont
inactifs et ne peuvent pas se connecter.

Créez un compte administrateur Django, puis démarrez le serveur :

```sh
python manage.py createsuperuser
python manage.py runserver
```

Le site Django est accessible à <http://localhost:8000/> et l’administration à
<http://localhost:8000/admin/>.

Les migrations initialisent également les sujets du sondage. Ses routes,
réservées aux utilisateurs connectés, sont :

- `GET /api/v1/polls/workshop/` : sujets, résultats et état du vote courant.
- `POST /api/v1/polls/workshop/` avec `{"option_id": "poll-01"}` : voter une seule fois.
- `POST /api/v1/polls/workshop/suggestions/` avec `{"topic": "..."}` : proposer un sujet.

Les formations sont consultables sans connexion :

- `GET /api/v1/trainings/resources/` : catalogue sans les contenus Markdown complets.
- `GET /api/v1/trainings/resources/<id>/` : contenu d’une fiche.
- `GET /api/v1/trainings/learning-path/` : étapes du parcours débutant.

Les fiches et les étapes se gèrent dans l’administration Django (`/admin/`).
La migration initiale reprend le catalogue qui était auparavant défini dans le frontend.

Le frontend utilise `VITE_API_URL` pour déterminer l’URL de l’API (par défaut
`http://localhost:8000/api/v1`, définie dans `frontend/.env.example`).

En local, Django lit les paramètres dans les variables d’environnement et ne charge
pas automatiquement `backend/.env`. Pour utiliser les connexions Google et GitHub,
copiez les modèles `.env.example` vers `backend/.env` et `frontend/.env`, puis
renseignez les identifiants OAuth fournis par Google et GitHub. Le secret GitHub
reste uniquement dans `backend/.env` ; ne le mettez jamais dans le frontend.

Dans la console Google, configurez l'origine JavaScript autorisée
`http://localhost:3000` (et `http://127.0.0.1:3000` si vous ouvrez le site avec cette
adresse) et utilisez le même identifiant client Web côté frontend et backend. Dans
les paramètres de l'application OAuth GitHub, configurez comme URL de callback
`http://localhost:3000/auth/github/callback`. Ouvrez le frontend avec `localhost`
pour que le domaine de callback corresponde aussi à celui de la session du navigateur.
La valeur
`GITHUB_REDIRECT_URI` du backend et `VITE_GITHUB_REDIRECT_URI` du frontend doivent
être identiques à cette URL. Après toute modification du `.env` frontend, relancez
Vite pour qu'il recharge les variables.

Avant un déploiement, configurez également `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`
et `DJANGO_ALLOWED_HOSTS` dans l’environnement du processus, ainsi que les URL et
identifiants OAuth correspondant au domaine de production.

## Lancer frontend et backend avec Docker

À la racine du dépôt, créez le fichier de configuration local du backend :

```sh
cp backend/.env.example backend/.env
```

Modifiez `DJANGO_SECRET_KEY` dans `backend/.env` avec une clé propre à votre
environnement. Ce fichier est ignoré par Git : ne le commitez pas.

Construisez les images et démarrez les deux services :

```sh
docker compose up --build
```

Adresses par défaut :

- Frontend : <http://localhost:3000>
- Administration Django : <http://localhost:8000/admin/>

Le backend applique les migrations et collecte les fichiers statiques à son
démarrage. Pour créer le compte administrateur Django dans le conteneur, ouvrez un
autre terminal à la racine et lancez :

```sh
docker compose exec backend python manage.py createsuperuser
```

Commandes Docker utiles :

```sh
docker compose ps                    # État et santé des services
docker compose logs -f frontend      # Logs frontend
docker compose logs -f backend      # Logs backend
docker compose down                  # Arrêter les services
```

Les données SQLite sont stockées dans le volume `sqlite_data` et sont conservées par
`docker compose down`. Pour supprimer aussi ces données, utilisez
`docker compose down -v`.

Si les ports par défaut sont déjà utilisés, choisissez-en d’autres au lancement :

```sh
FRONTEND_PORT=3300 BACKEND_PORT=8001 docker compose up --build
```

Sous PowerShell :

```powershell
$env:FRONTEND_PORT = "3300"
$env:BACKEND_PORT = "8001"
docker compose up --build
```

Un service peut aussi être lancé seul, par exemple `docker compose up --build
frontend` ou `docker compose up --build backend`.

## Git

Le frontend et le backend font partie du même dépôt. Exécutez les commandes Git depuis
la racine pour suivre leurs changements ensemble :

```sh
git status
git add frontend backend docker-compose.yml README.md .gitignore
git commit -m "Décrire les changements"
git push
```

Les fichiers `.env` locaux, les dépendances installées, les bases SQLite et les
fichiers générés ne sont pas suivis. Les fichiers `.env.example` sont les modèles de
configuration à partager.

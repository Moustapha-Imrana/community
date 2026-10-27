# La Cellule — Communauté des Informaticiens du Niger

Le dépôt contient deux applications suivies ensemble avec Git :

- `frontend/` : interface React, TypeScript et Vite.
- `backend/` : projet Django, actuellement utilisé notamment pour l’administration.

Le frontend ne communique pas encore avec le backend : ils peuvent être lancés
séparément ou ensemble avec Docker Compose.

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
```

Créez un compte administrateur Django, puis démarrez le serveur :

```sh
python manage.py createsuperuser
python manage.py runserver
```

Le site Django est accessible à <http://localhost:8000/> et l’administration à
<http://localhost:8000/admin/>.

En local, Django lit les paramètres dans les variables d’environnement et ne charge
pas automatiquement `backend/.env`. Pour un usage de développement, des valeurs de
repli sont définies dans `backend/config/settings.py`. Avant un déploiement, configurez
au minimum `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False` et `DJANGO_ALLOWED_HOSTS` dans
l’environnement du processus.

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

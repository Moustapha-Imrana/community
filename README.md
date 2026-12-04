# La Cellule Communauté des informaticiens du Niger
 
La Cellule est une plateforme communautaire composée d'un frontend web et d'une API. Le dépôt Git contient les deux applications : il suffit de le cloner une seule fois.
 
## Structure du projet
 
```text
community/
├── backend/                 # API Django REST et administration
│   ├── api/                 # Routes API, commandes et tests communs
│   ├── config/              # Configuration Django
│   ├── events/              # Événements et inscriptions
│   ├── forums/              # Questions, réponses et votes
│   ├── news/                # Actualités
│   ├── notifications/       # Notifications des membres
│   ├── partners/            # Partenaires et propositions
│   ├── polls/               # Sondages
│   ├── projects/            # Projets et contributions
│   ├── trainings/           # Ressources et parcours de formation
│   ├── users/               # Comptes et authentification
│   ├── manage.py
│   ├── pyproject.toml       # Dépendances Python (géré par uv)
│   ├── uv.lock              # Versions figées (à commiter)
│   ├── .python-version      # Version de Python utilisée par uv
│   ├── requirements/        # Dépendances base, dev et prod (utilisées par le Dockerfile)
│   ├── requirements.txt     # Alias de compatibilité pour l'environnement dev
│   ├── pytest.ini
│   └── .env.example
├── frontend/                # Application React, TypeScript et Vite
│   ├── src/
│   ├── package.json
│   └── .env.example
├── .env.example             # Variables Docker Compose
├── docker-compose.yml       # Démarrage des deux services
└── README.md
```
 
Le frontend appelle l'API du backend sous `/api/v1/`. Le backend utilise SQLite en développement local et PostgreSQL dans Docker Compose. Il fournit également l'interface d'administration Django et la documentation interactive de l'API.
 
## Prérequis
 
### Pour le lancement local
 
- Git
- [uv](https://docs.astral.sh/uv/), qui gère l'environnement virtuel et les dépendances Python du backend
- Node.js 22 et npm
 
Il n'est pas nécessaire d'installer Python à la main : `uv` utilise la version indiquée dans `backend/.python-version` (3.13) et la télécharge si elle est absente.
 
Installation de `uv` :
 
```sh
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```
 
```powershell
# Windows PowerShell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```
 
Fermez puis rouvrez le terminal après l'installation et vérifiez avec `uv --version`.
 
Les bibliothèques Python sont déclarées dans `backend/pyproject.toml` et figées dans `backend/uv.lock`. Celles du frontend sont installées depuis `frontend/package-lock.json`.
 
### Pour Docker
 
- Docker Engine
- Le plugin Docker Compose (`docker compose`)
 
Avec Docker, il n'est pas nécessaire d'installer Python, uv, Node.js ou les dépendances du projet sur la machine hôte.
 
## Cloner le projet
 
Dépôt à cloner : <https://github.com/Moustapha-Imrana/community.git>
 
```sh
git clone https://github.com/Moustapha-Imrana/community.git
cd community
```
 
Les commandes Docker de ce guide sont à exécuter depuis cette racine. Pour le lancement local, les commandes doivent être exécutées dans `backend/` ou `frontend/`, selon le terminal.
 
## Contribuer au projet
 
Les contributions sont les bienvenues : correction de bugs, nouvelles fonctionnalités, documentation et tests.
 
1. **Forkez** le dépôt sur GitHub si vous n'avez pas les droits d'écriture. Si vous êtes déjà collaborateur, vous pouvez cloner directement le dépôt.
2. **Clonez votre fork** et ajoutez le dépôt d'origine comme remote `upstream` :
 
```sh
git clone https://github.com/<VOTRE_NOM_GITHUB>/community.git
cd community
git remote add upstream https://github.com/Moustapha-Imrana/community.git
```
 
   Si vous avez cloné directement le dépôt, ajoutez-le plutôt sous le nom `origin` et omettez la configuration d'`upstream`.
3. **Partez de la branche `develop` à jour** et créez une branche dédiée à votre changement. Un clone est normalement déjà placé sur la branche par défaut `develop` ; vérifiez avec `git branch --show-current`. Si vous êtes sur une autre branche, basculez sur `develop` :
 
```sh
git switch develop
```
 
   Mettez ensuite `develop` à jour et créez votre branche :
 
```sh
git fetch upstream
git pull --rebase upstream develop
git switch -c <type>/<description-courte>
```
 
   Pour un clone direct avec le dépôt d'origine nommé `origin`, remplacez `upstream` par `origin`.
4. **Réalisez votre changement**, puis exécutez les vérifications pertinentes : `uv run pytest` pour le backend (depuis `backend/`), et `npm run lint` ainsi que `npm run build` pour le frontend. Si vous modifiez les deux applications, vérifiez les deux.
5. **Commitez** avec un message clair, puis poussez votre branche :
 
```sh
git add <fichiers-modifies>
git commit -m "feat: ajouter une fonctionnalite"
git push -u origin <type>/<description-courte>
```
 
   Si vous avez ajouté ou mis à jour une dépendance Python, commitez aussi `backend/pyproject.toml` et `backend/uv.lock` (voir [Gérer les dépendances Python](#gérer-les-dépendances-python)).
6. **Ouvrez une Pull Request** vers la branche `develop` du dépôt [Moustapha-Imrana/community](https://github.com/Moustapha-Imrana/community). Décrivez le problème résolu ou le comportement ajouté, indiquez les tests exécutés et joignez des captures d'écran si le changement touche l'interface.
 
### Convention de nommage des branches
 
Utilisez le format `<type>/<description-courte>` : type en minuscules, description concise en kebab-case (mots séparés par des tirets), sans espace ni accent. Choisissez le préfixe correspondant au changement :
 
| Préfixe | Utilisation | Exemple |
| --- | --- | --- |
| `feature/` | Nouvelle fonctionnalité | `feature/notifications-membres` |
| `fix/` | Correction de bug | `fix/inscription-evenement` |
| `docs/` | Documentation | `docs/guide-contribution` |
| `refactor/` | Refactorisation sans changement fonctionnel visé | `refactor/services-api` |
| `test/` | Ajout ou modification de tests | `test/authentification-api` |
| `chore/` | Maintenance et tâches techniques | `chore/mise-a-jour-dependances` |
 
Ne travaillez pas directement sur `develop` : utilisez une branche par changement et soumettez une Pull Request vers `develop`. Les exemples de commits existants utilisent notamment le préfixe `feat:` ; les préfixes `fix:`, `docs:`, `refactor:`, `test:`, `build:` et `chore:` permettent de garder des messages de commit descriptifs et cohérents.
 
## Lancement local sans Docker
 
Les deux applications se lancent séparément : démarrez le backend dans un terminal, puis le frontend dans un deuxième terminal. Laissez les deux commandes de serveur en cours d'exécution.
 
### 1. Configurer et démarrer le backend
 
Depuis la racine du dépôt :
 
```sh
cd backend
cp .env.example .env
```
 
Sous Windows PowerShell, `cp` fonctionne aussi ; sinon utilisez `Copy-Item .env.example .env`.
 
Ouvrez `backend/.env` et définissez au minimum une clé `DJANGO_SECRET_KEY` privée. Pour le développement local, définissez également :
 
```dotenv
DJANGO_DEBUG=True
```
 
Django charge automatiquement ce fichier `.env`. Pour générer une clé, vous pouvez lancer `uv run python -c "import secrets; print(secrets.token_urlsafe(50))"` et copier le résultat dans `DJANGO_SECRET_KEY`. Les valeurs par défaut de `DJANGO_ALLOWED_HOSTS` conviennent au lancement local.
 
Installez les dépendances. `uv sync` crée l'environnement virtuel `.venv` dans `backend/` et installe exactement les versions de `uv.lock`, dépendances de développement (pytest, etc.) comprises :
 
```sh
uv sync
```
 
Il n'y a pas d'environnement à activer : préfixez simplement les commandes par `uv run`. Préparez ensuite la base :
 
```sh
uv run python manage.py migrate
uv run python manage.py seed_data
```
 
`seed_data` ajoute des données de démonstration (comptes désactivés, événements, projets, forum, partenaires, actualités et sondage). Cette commande est réexécutable sans dupliquer les données existantes. Les ressources et étapes de formation sont initialisées par les migrations.
 
Créez un compte administrateur si vous souhaitez utiliser l'administration Django, puis démarrez l'API :
 
```sh
uv run python manage.py createsuperuser
uv run python manage.py runserver
```
 
Le backend est alors accessible sur <http://localhost:8000/>. L'administration est disponible à <http://localhost:8000/admin/> et la documentation API sur <http://localhost:8000/api/v1/swagger/> (ou <http://localhost:8000/api/v1/redoc/>).
 
Après un `git pull`, relancez `uv sync` si `pyproject.toml` ou `uv.lock` ont changé.
 
### 2. Configurer et démarrer le frontend
 
Dans un deuxième terminal, placez-vous à la racine du dépôt, puis entrez dans `frontend/` :
 
```sh
cd frontend
cp .env.example .env
npm ci
npm run dev
```
 
Le frontend est accessible sur <http://localhost:3000/>. `VITE_API_URL` dans `frontend/.env` doit pointer vers l'API, par défaut `http://localhost:8000/api/v1`. Si vous modifiez ce fichier, redémarrez Vite pour prendre en compte les nouvelles valeurs.
 
Commandes utiles depuis `frontend/` :
 
```sh
npm run lint    # Vérification TypeScript
npm run build   # Build de production dans dist/
npm run preview # Prévisualisation du build
```
 
Pour arrêter les serveurs locaux, faites `Ctrl+C` dans chacun des deux terminaux.
 
### Gérer les dépendances Python
 
Les dépendances sont déclarées dans `backend/pyproject.toml` et figées dans `backend/uv.lock`. Elles sont réparties en trois niveaux :
 
- **dépendances du projet** (`[project.dependencies]`) : nécessaires à l'exécution ;
- **groupe `dev`** : pytest, pytest-django, pytest-cov, factory-boy, django-storages. Il est installé par défaut par `uv sync` ;
- **groupe `prod`** : gunicorn et django-storages, installé uniquement avec `--group prod`.
 
Depuis `backend/` :
 
```sh
uv add nom-du-paquet              # dépendance d'exécution
uv add --dev nom-du-paquet        # dépendance de développement
uv add --group prod nom-du-paquet # dépendance de production uniquement
uv remove nom-du-paquet           # retirer une dépendance
uv lock --upgrade-package nom-du-paquet  # mettre à jour un paquet
uv sync                           # réaligner l'environnement sur uv.lock
```
 
Commitez toujours `pyproject.toml` et `uv.lock` ensemble.
 
> **Important tant que Docker utilise pip.** Le `Dockerfile` installe encore les dépendances depuis `backend/requirements/prod.txt` (qui inclut `base.txt`). Toute dépendance nécessaire en production doit donc être ajoutée **à la fois** avec `uv add` et dans `backend/requirements/base.txt` (ou `prod.txt`), sinon elle sera absente de l'image. Cette double déclaration disparaîtra lorsque le `Dockerfile` sera migré vers `uv`.
 
`gunicorn` est installé dans le groupe `prod` et ne fonctionne pas sous Windows : il n'est utile que dans l'image Docker (Linux). En local, utilisez `runserver`.
 
## Lancement avec Docker
 
À la racine du dépôt, créez les fichiers d'environnement nécessaires :
 
```sh
cp .env.example .env
cp backend/.env.example backend/.env
```
 
Définissez un mot de passe PostgreSQL unique dans `.env` et remplacez `DJANGO_SECRET_KEY` dans `backend/.env` par une clé propre à votre installation (la commande de génération est indiquée dans la section précédente). Si la clé Django contient le caractère `$`, entourez sa valeur de guillemets simples dans `backend/.env` pour éviter son interprétation par Docker Compose. Puis construisez les images et démarrez les services :
 
```sh
docker compose up --build
```
 
Compose attend que PostgreSQL soit prêt avant de lancer le backend. Celui-ci applique les migrations du schéma et collecte les fichiers statiques à son démarrage. Nginx sert le frontend et transmet les requêtes `/api/` au backend. Le volume `postgres_data` persiste la base PostgreSQL et `media_data` persiste les médias.
 
L'image du backend est construite avec Python 3.12 et installe ses dépendances depuis `backend/requirements/prod.txt`. Elle ne lit pas encore `uv.lock` : voir la remarque dans [Gérer les dépendances Python](#gérer-les-dépendances-python).
 
Docker démarre une base PostgreSQL neuve : les données d'un ancien volume SQLite ne sont pas importées. Elles ne sont pas supprimées par ce changement, mais restent dans l'ancien volume; toute migration de données doit être planifiée séparément, après sauvegarde.
 
Le stockage S3 est facultatif : les dépendances de `prod.txt` sont déjà présentes dans l'image Docker (en local, installez-les avec `uv sync --group prod`). Définissez ensuite `USE_S3_STORAGE=True` et `AWS_STORAGE_BUCKET_NAME` (ainsi que la région ou les identifiants si votre fournisseur l'exige). Il reste désactivé par défaut.
 
Les logs du backend sont émis en JSON sur la sortie standard; `DJANGO_LOG_LEVEL` règle leur niveau.
 
Adresses par défaut :
 
- Application : <http://localhost:3000/>
- Administration Django : <http://localhost:8000/admin/>
- Documentation API : <http://localhost:8000/api/v1/swagger/>
- Santé du backend : <http://localhost:8000/api/health/>
 
Le conteneur ne crée pas de compte administrateur et ne charge pas automatiquement les données de démonstration. Dans un autre terminal, à la racine du dépôt, exécutez au besoin (le conteneur n'utilise pas `uv`, donc pas de préfixe `uv run`) :
 
```sh
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py seed_data
```
 
Commandes Docker utiles :
 
```sh
docker compose ps                    # État des services
docker compose logs -f backend       # Logs du backend
docker compose logs -f frontend      # Logs du frontend
docker compose down                  # Arrêter les services
```
 
La base PostgreSQL est conservée dans `postgres_data`, même après `docker compose down`. La commande suivante supprime les volumes nommés, y compris toutes les données PostgreSQL et médias :
 
```sh
docker compose down -v
```
 
Si les ports par défaut sont occupés, définissez `FRONTEND_PORT` et `BACKEND_PORT` avant le démarrage. Exemple sous Linux/macOS :
 
```sh
FRONTEND_PORT=3300 BACKEND_PORT=8001 docker compose up --build
```
 
Sous Windows PowerShell :
 
```powershell
$env:FRONTEND_PORT = "3300"
$env:BACKEND_PORT = "8001"
docker compose up --build
```
 
L'application sera alors sur <http://localhost:3300/> et l'administration sur <http://localhost:8001/admin/>.
 
## Configuration facultative des connexions sociales (lancement local)
 
Google et GitHub ne sont pas requis pour démarrer les applications. Pour activer ces connexions :
 
1. Copiez et renseignez les fichiers `backend/.env` et `frontend/.env` à partir de leurs fichiers `.env.example`.
2. Pour Google, utilisez le même identifiant client Web dans `GOOGLE_CLIENT_ID` (backend) et `VITE_GOOGLE_CLIENT_ID` (frontend). Ajoutez `http://localhost:3000` aux origines JavaScript autorisées du client OAuth.
3. Pour GitHub, renseignez `GITHUB_CLIENT_ID` et `GITHUB_CLIENT_SECRET` uniquement dans le backend, puis `VITE_GITHUB_CLIENT_ID` dans le frontend. Configurez l'URL de callback GitHub à `http://localhost:3000/auth/github/callback`, et utilisez cette même valeur dans `GITHUB_REDIRECT_URI` et `VITE_GITHUB_REDIRECT_URI`.
 
Ouvrez l'application avec `localhost` si les URL OAuth ont été configurées avec `localhost` : le nom d'hôte doit correspondre. Ne mettez jamais un secret OAuth dans une variable `VITE_*`, car ces variables sont intégrées au code frontend rendu public.
 
## Sécurité et opérations backend
 
### Throttling, cache et reverse proxy
 
Nginx transmet `X-Forwarded-For` au backend. `REST_FRAMEWORK_NUM_PROXIES` doit correspondre au nombre de proxies de confiance qui ajoutent cette chaîne : Compose le règle à `1` par défaut (modifiable via `.env` à la racine). Le fichier `backend/.env.example` le règle à `0` pour éviter de faire confiance à un en-tête falsifiable quand `runserver` est exposé directement en local.
 
Le cache des throttles est choisi dans cet ordre :
 
1. Si `REDIS_URL` est défini, le backend utilise le cache Redis partagé.
2. Sinon `CACHE_BACKEND=database` utilise `DatabaseCache`, avec la table `django_cache`.
3. Sans sélection explicite, le backend utilise `LocMemCache` en mode debug et `DatabaseCache` hors debug.
 
Après avoir préparé la base, créez une fois la table de cache si `DatabaseCache` est utilisé :
 
```sh
cd backend
uv run python manage.py createcachetable django_cache
```
 
Cette table doit exister avant de servir des requêtes ou de démarrer plusieurs processus backend. `LocMemCache` est réservé au développement ou aux tests isolés, car il n'est pas partagé entre processus.
 
### Nettoyage des refresh tokens expirés
 
Les tokens invalidés restent dans les tables de blacklist jusqu'au nettoyage. Exécutez quotidiennement la commande suivante avec le même environnement que le backend :
 
```sh
cd /chemin/vers/community/backend
uv run --frozen --no-dev python manage.py flushexpiredtokens
```
 
Sur un serveur déployé avec Docker, exécutez plutôt `docker compose exec backend python manage.py flushexpiredtokens`.
 
Planifiez-la avec cron ou un ordonnanceur (par exemple tous les jours à 03:00) et surveillez son code de sortie. Elle ne révoque pas les tokens encore valides.
 
### Paramètres HTTPS de production
 
Avec `DJANGO_DEBUG=False`, une `DJANGO_SECRET_KEY` explicite est obligatoire. Par défaut, le backend active `SECURE_SSL_REDIRECT`, HSTS (un an, sous-domaines et preload), `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE` et `SECURE_PROXY_SSL_HEADER` (`X-Forwarded-Proto: https`). Les variables `DJANGO_SECURE_SSL_REDIRECT`, `DJANGO_SECURE_HSTS_SECONDS`, `DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS`, `DJANGO_SECURE_HSTS_PRELOAD`, `DJANGO_SESSION_COOKIE_SECURE`, `DJANGO_CSRF_COOKIE_SECURE` et `DJANGO_TRUST_X_FORWARDED_PROTO` permettent d'ajuster ces valeurs selon le proxy TLS. Ne faites confiance à `X-Forwarded-Proto` que derrière un proxy que vous contrôlez.
 
Le Nginx fourni écoute actuellement en HTTP sur le port 80. En production, terminez TLS sur un proxy contrôlé et configurez le chemin de proxy pour préserver correctement le protocole HTTPS jusqu'à Django. Pour un smoke test Compose local sans TLS, définissez temporairement `DJANGO_SECURE_SSL_REDIRECT=False` dans `backend/.env`; ne reprenez pas ce réglage en production.
 
### Migration des données SQLite vers PostgreSQL
 
Cette procédure ne doit être lancée qu'après planification d'une fenêtre de maintenance et sauvegarde vérifiée de SQLite **et** de `media/`. Elle copie les données via un fixture Django; elle ne supprime ni ne modifie la base SQLite source.
 
1. Arrêtez les écritures et sauvegardez la base et les médias vers un emplacement sécurisé hors dépôt.
2. Exportez les données depuis SQLite en UTF-8. Remplacez le chemin de base et celui du fichier de sortie par vos chemins :
 
```sh
cd backend
DATABASE_URL=sqlite:////chemin/absolu/vers/community/backend/db.sqlite3 \
  PYTHONIOENCODING=utf-8 uv run python manage.py dumpdata \
  --natural-foreign --natural-primary \
  --exclude contenttypes --exclude auth.permission --indent 2 \
  > /chemin/securise/community-data.json
```
 
3. Préparez le schéma PostgreSQL vide en appliquant toutes les migrations, puis chargez le fixture UTF-8 :
 
```sh
DATABASE_URL='postgresql://USER:PASSWORD@HOST:5432/DB' \
  uv run python manage.py migrate --noinput
DATABASE_URL='postgresql://USER:PASSWORD@HOST:5432/DB' \
  PYTHONIOENCODING=utf-8 uv run python manage.py loaddata \
  /chemin/securise/community-data.json
```
 
4. Vérifiez les comptes, les relations, les volumes de données, les fichiers de `media/`, puis lancez `uv run python manage.py check` et les tests avant de rouvrir les écritures. Gardez le fixture et les sauvegardes hors dépôt et supprimez-les selon votre politique de conservation.
 
`events.created_by` est nullable : la migration ajoute ce champ sans attribuer rétroactivement les événements historiques à un membre. Les événements existants sans propriétaire doivent être examinés et, si nécessaire, attribués explicitement avant d'activer les modifications par propriétaire.
 
## Tests et vérifications
 
Depuis `backend/` (aucune activation d'environnement n'est nécessaire) :
 
```sh
uv run pytest --cov=.
uv run python manage.py test
uv run python manage.py check
```
 
`pytest` et `manage.py test` n'avaient pas la même découverte au moment du relevé initial (108 contre 97 tests). L'écart de 11 correspond aux tests du paquet `api/` : `api/tests.py` et `api/test_exceptions.py`, `api/test_factories.py`, `api/test_health.py`. `pytest.ini` configure `tests.py`, `test_*.py`, `*_tests.py` et `--import-mode=importlib`, qui conserve les imports relatifs de ces tests; la découverte Django standard ne les exécutait pas dans `manage.py test`. Au relevé Phase 2.5, les comptes étaient respectivement 122 et 111, avec le même écart. Utilisez `uv run pytest --cov=.` pour exécuter l'ensemble des tests; `manage.py test` reste une vérification complémentaire.
 
Depuis `frontend/` :
 
```sh
npm run lint
npm run build
```
 
## Dépannage
 
- **`uv` n'est pas reconnu :** fermez et rouvrez le terminal après l'installation (le `PATH` n'est pas rechargé dans une session déjà ouverte). Vérifiez avec `uv --version`.
- **`No pyproject.toml found` :** vous n'êtes pas dans `backend/`. `uv` cherche le `pyproject.toml` dans le dossier courant puis dans les dossiers parents.
- **`ModuleNotFoundError` au lancement ou aux tests :** les dépendances ne sont pas à jour. Lancez `uv sync` depuis `backend/`, notamment après un `git pull`.
- **Le port 3000 ou 8000 est déjà utilisé :** arrêtez l'autre service ou choisissez d'autres ports. Pour Docker, utilisez `FRONTEND_PORT` et `BACKEND_PORT` comme indiqué plus haut.
- **Le frontend affiche une erreur réseau :** vérifiez que le backend tourne et que `VITE_API_URL` vaut `http://localhost:8000/api/v1` dans `frontend/.env`, puis redémarrez Vite.
- **`docker compose up` indique que `backend/.env` manque :** créez-le à partir de `backend/.env.example` avant de lancer Docker Compose.
- **Compose indique que `POSTGRES_PASSWORD` manque :** créez le fichier `.env` à la racine à partir de `.env.example` et définissez un mot de passe unique.
- **L'administration ne reconnaît pas le compte :** créez le compte dans le même environnement que celui qui exécute le backend. En local, `uv run python manage.py createsuperuser` ; pour Docker, `docker compose exec backend python manage.py createsuperuser`.
- **Les changements de dépendances frontend ne sont pas installés :** depuis `frontend/`, relancez `npm ci`.
 
## Données et sécurité
 
- Les fichiers `.env` locaux, la base SQLite locale, les environnements virtuels (`.venv`), les dépendances installées et les fichiers générés sont ignorés par Git. Les fichiers `.env.example` sont les modèles à partager. En revanche, `pyproject.toml`, `uv.lock` et `.python-version` doivent être commités.
- Ne commitez ni clé Django ni secret OAuth. En particulier, `GITHUB_CLIENT_SECRET` doit rester côté backend.
- La configuration montrée ici est destinée au développement. Avant un déploiement, configurez une clé secrète dédiée, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS` adapté au domaine, les URL OAuth de production et une stratégie de sauvegarde de la base de données. Pour un PostgreSQL hébergé qui exige TLS, définissez également `DATABASE_SSL_REQUIRE=True`.
 
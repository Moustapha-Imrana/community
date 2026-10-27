# Community

Ce dépôt Git contient le frontend React/Vite et le backend Django. Ils sont versionnés
ensemble depuis la racine du dépôt ; il n’y a pas de dépôt Git séparé dans `frontend/`
ou `backend/`.

## Lancer le projet avec Docker

Prérequis : Docker Engine et le plugin Docker Compose.

```sh
cp backend/.env.example backend/.env
```

Remplacez `DJANGO_SECRET_KEY` dans `backend/.env` par une clé secrète propre à votre
environnement. Ce fichier est ignoré par Git ; ne commitez jamais vos secrets.

Depuis la racine du dépôt, construisez et lancez les deux services :

```sh
docker compose up --build
```

Adresses locales :

- Frontend : <http://localhost:3000>
- Administration Django : <http://localhost:8000/admin/>

Les conteneurs frontend et backend disposent chacun d’un contrôle de santé Docker.
Le backend applique les migrations et collecte les fichiers statiques au démarrage.
Les données SQLite sont conservées dans le volume Docker `sqlite_data`.

Commandes utiles :

```sh
docker compose ps
docker compose logs -f frontend backend
docker compose down
```

`docker compose down` conserve les données. `docker compose down -v` supprime aussi
le volume SQLite.

Pour ne démarrer qu’un service, utilisez par exemple `docker compose up --build frontend`
ou `docker compose up --build backend`.

Si les ports `3000` ou `8000` sont déjà utilisés, vous pouvez les remplacer à la
commande :

```sh
FRONTEND_PORT=3300 BACKEND_PORT=8001 docker compose up --build
```

Le frontend actuel ne fait pas encore d’appels au backend ; les deux services sont
donc conteneurisés ensemble, mais fonctionnent indépendamment pour le moment.

## Git

Exécutez les commandes Git depuis la racine pour suivre les changements frontend et
backend dans le même commit :

```sh
git status
git add frontend backend docker-compose.yml README.md .gitignore
git commit -m "Describe the change"
git push
```

Les fichiers `.env` locaux, dépendances, bases SQLite et sorties de build sont exclus
du suivi par Git. Les fichiers `.env.example` restent versionnés comme modèles de
configuration.

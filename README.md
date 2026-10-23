# Community

## Lancer avec Docker

Prérequis : Docker avec le plugin Docker Compose.

```sh
cp backend/.env.example backend/.env
```

Remplacez ensuite `DJANGO_SECRET_KEY` dans `backend/.env` par une clé secrète propre à votre environnement, puis lancez les services depuis ce dossier :

```sh
docker compose up --build
```

- Frontend : <http://localhost:3000>
- Administration Django : <http://localhost:8000/admin/>

Les données SQLite sont conservées dans le volume Docker `sqlite_data`. Django applique les migrations et collecte les fichiers statiques au démarrage.

Pour arrêter les services, utilisez `docker compose down`. Les données sont préservées ; `docker compose down -v` les supprime.

Le frontend actuel ne fait pas encore d'appels au backend. Le backend Django est donc fourni séparément et reste accessible pour son administration.

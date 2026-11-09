# Vérifications à effectuer avant déploiement

Ces opérations sont reportées et ne sont pas exécutées pendant la Phase 2.5.

## Tests de concurrence sur PostgreSQL

Prérequis : configurer les variables Compose et disposer de l'image backend. La base de test créée par Django est isolée; `DJANGO_DEBUG=True` choisit LocMemCache pour cette seule exécution de tests.

```sh
docker compose up -d db
docker compose run --build --rm -e DJANGO_DEBUG=True backend \
  python manage.py test events.tests.EventRegistrationConcurrencyTests
```

Résultat attendu : le test `test_concurrent_registrations_do_not_exceed_event_capacity` passe sur PostgreSQL, aucune inscription ne dépasse la capacité et une seule inscription est enregistrée par utilisateur/événement.

Lecture du code effectuée en Phase 2.5 : l'inscription utilise `transaction.atomic()` et une mise à jour conditionnelle `current_attendees < max_attendees` avec `F()`, ainsi qu'une contrainte d'unicité. Elle **n'utilise pas `select_for_update()`**; ce point doit être pris en compte lors de l'interprétation du test PostgreSQL.

## Smoke test Docker Compose

Prérequis : configurer les fichiers `.env` et construire les images. Pour le cache par base de données, créer d'abord sa table sur la base de l'application :

Pour le smoke test local HTTP uniquement, définir `DJANGO_SECURE_SSL_REDIRECT=False` dans `backend/.env` avant de lancer les commandes ci-dessous. Ne pas désactiver cette protection sur un déploiement HTTPS.

```sh
docker compose up -d db
docker compose run --build --rm backend python manage.py migrate --noinput
docker compose run --rm backend python manage.py createcachetable django_cache
docker compose up --build
docker compose ps
curl -fsS http://localhost:3000/
curl -fsS http://localhost:8000/api/health/
```

Résultat attendu : les services `db`, `backend` et `frontend` sont `healthy`/`running`, la page frontend répond en HTTP 200 et `/api/health/` renvoie un statut sain. Ne pas utiliser `docker compose down -v` pendant cette vérification : cette commande supprime les volumes persistants.

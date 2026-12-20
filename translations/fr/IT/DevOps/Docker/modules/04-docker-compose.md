---
translationOf: 86129d4a6b56
title: Docker Compose
description: Décrivez dans un seul fichier une application composée de plusieurs conteneurs, et démarrez-la avec une seule commande.
---

# Docker Compose

Les vraies applications ont plusieurs parties : un serveur web, une base de données, parfois un cache. Démarrer chacune avec sa propre longue commande `docker run` est fastidieux et source d’erreurs. **Compose** met toute la configuration dans un fichier.

## Une application web et sa base de données

```yaml title="compose.yaml"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:example@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: example
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:
```

Vous pouvez [télécharger ce fichier](../compose.yaml) et l’adapter. Ensuite, depuis le dossier qui le contient :

```bash
docker compose up --detach    # build, create and start everything
docker compose logs --follow  # combined logs
docker compose down           # stop and remove the containers
```

`down` conserve les volumes nommés, donc la base de données survit. Ajoutez `--volumes` pour les supprimer aussi.

## Les conteneurs se trouvent par leur nom

Regardez l’adresse dans `DATABASE_URL` : l’hôte est simplement `db`. Compose place tous les services sur un réseau privé où **chaque nom de service est un nom d’hôte**.

C’est aussi pour cela que la base de données n’a pas de section `ports`. Le service web la joint par le réseau privé, et rien à l’extérieur n’en a besoin.

> [!IMPORTANT]
> À l’intérieur d’un conteneur, `localhost` désigne *ce conteneur*, et non votre machine ni les autres services. Utiliser `localhost` là où il faut un nom de service est l’erreur la plus courante avec Compose.

## Attendre qu’un service soit prêt

Un conteneur démarré n’est pas forcément un conteneur prêt. PostgreSQL a besoin d’un moment avant d’accepter des connexions. Le `healthcheck` indique à Docker comment le tester, et `condition: service_healthy` fait attendre `web` jusqu’à ce que le test réussisse.

## À vous de jouer

1. Ajoutez un service `cache` qui utilise l’image `redis:8-alpine`.
2. Depuis le service `web`, à quel nom d’hôte et à quel port vous connecteriez-vous ? Redis écoute sur le port 6379.
3. Lancez `docker compose down`, puis de nouveau `up`. La base de données contient-elle toujours ses données ?

Quand vous avez terminé, vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).

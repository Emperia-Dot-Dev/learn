---
translationOf: 9f4a8422e5e5
title: Quiz final
description: Dockerfiles, cache et Compose. Terminez d’abord les leçons.
---

## Ordre des instructions

Vous avez changé une ligne du code source. Quelle version évite de réinstaller les dépendances ?

- [ ] Tout copier, puis installer

  ```dockerfile
  COPY . .
  RUN npm ci
  ```

- [x] Copier les manifestes, installer, puis copier le reste

  ```dockerfile
  COPY package*.json ./
  RUN npm ci
  COPY . .
  ```

Explanation: Un changement invalide sa propre couche et toutes les suivantes. Dans la deuxième version, le code source est copié *après* l’installation, qui reste donc en cache.

## RUN et CMD

Quelle est la différence entre `RUN` et `CMD` ?

- [x] `RUN` s’exécute pendant la construction de l’image, `CMD` au démarrage d’un conteneur
- [ ] `RUN` s’exécute au démarrage d’un conteneur, `CMD` pendant la construction de l’image
- [ ] Ce sont deux façons d’écrire la même instruction

Explanation: Le résultat de `RUN` fait partie de l’image. `CMD` ne fait qu’enregistrer la commande par défaut.

## Noms de service

Avec Compose, le service `web` a besoin de la base de données du service `db`, sur le port par défaut de PostgreSQL. Quelle adresse fonctionne ?

- [ ] `localhost:5432`
- [x] `db:5432`
- [ ] `host:db:5432`

Explanation: Chaque nom de service est un nom d’hôte sur le réseau privé créé par Compose. `localhost` serait le conteneur `web` lui-même.

## Secrets

Lesquelles de ces pratiques exposent un mot de passe à toute personne qui possède l’image ?

- [x] `ENV DB_PASSWORD=hunter2` dans le Dockerfile
- [x] Copier `.env` dans l’image et le supprimer dans un `RUN` ultérieur
- [ ] Passer `--env-file .env` à `docker run`

Explanation: Les couches d’une image sont permanentes. Supprimer un fichier plus tard ne fait que le masquer dans la vue finale, et la couche qui l’a ajouté reste lisible. Les valeurs passées à `docker run` n’entrent jamais dans l’image.

## Builds multi-étapes

Pourquoi utiliser plus d’un `FROM` dans un Dockerfile ?

- [ ] Pour lancer deux conteneurs à partir d’une image
- [x] Pour laisser les outils de construction en dehors de l’image finale
- [ ] Pour prendre en charge plusieurs systèmes d’exploitation à la fois

Explanation: Seule la dernière étape devient l’image. Les étapes précédentes peuvent être aussi lourdes que nécessaire.

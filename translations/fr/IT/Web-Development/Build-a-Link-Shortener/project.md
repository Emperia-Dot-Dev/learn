---
translationOf: bedf6bf81ae3
title: Construire un raccourcisseur de liens
description: "Un petit projet avec de vraies décisions à prendre : une API, une base de données, des redirections et la lutte contre les abus."
duration: 1 à 2 week-ends
tags: Web, API, SQL, Projet
prerequisites:
  - Un langage backend dans lequel vous savez écrire une petite API
  - Les bases de SQL
---

# Construire un raccourcisseur de liens

Transformez `https://example.com/a/very/long/address` en `sho.rt/x7Kq2`. Cela semble anodin, et c’est ce qui en fait un bon projet : la première version prend un après-midi, et les questions intéressantes commencent juste après.

## Ce que vous allez construire

| Requête | Réponse |
| --- | --- |
| `POST /links` avec `{ "url": "..." }` | `201` avec le code court |
| `GET /:code` | Une redirection vers l’adresse d’origine |
| `GET /links/:code/stats` | Le nombre de visites |

Utilisez le langage et la base de données de votre choix.

## Étape 1 : ça marche

Enregistrez les liens dans une seule table :

```sql
CREATE TABLE links (
    code       TEXT PRIMARY KEY,
    url        TEXT NOT NULL,
    visits     INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**C’est terminé quand** vous pouvez créer un lien avec `curl`, l’ouvrir dans un navigateur et arriver au bon endroit.

## Étape 2 : les mauvaises entrées sont refusées

- N’acceptez que les adresses en `http:` et `https:`. Que pourrait-il se passer avec `javascript:` ?
- Renvoyez `400` avec un message utile pour les entrées non valides, et `404` pour les codes inconnus.
- Limitez la longueur de l’adresse.

**C’est terminé quand** toutes les mauvaises requêtes que vous pouvez imaginer reçoivent une réponse claire et qu’aucune ne fait planter le serveur.

## Étape 3 : les codes sont bons

Avec 62 caractères (`a-z`, `A-Z`, `0-9`) et $n$ positions, il existe $62^n$ codes. Pour $n = 6$, cela fait environ 57 milliards.

Des codes aléatoires peuvent pourtant entrer en collision bien avant d’être épuisés. Laissez la base de données trancher : insérez, et recommencez si la clé primaire existe déjà.

> [!IMPORTANT]
> Ne vérifiez pas d’abord si le code existe pour l’insérer ensuite. Deux requêtes peuvent passer la vérification au même moment.

**C’est terminé quand** vous avez provoqué une collision dans un test et que l’API l’a gérée.

## Étape 4 : compter les visites

```sql
UPDATE links SET visits = visits + 1 WHERE code = $1 RETURNING url;
```

Pourquoi est-ce mieux que de lire le nombre, d’y ajouter un et de le réécrire ? Regardez ensuite votre redirection. Avec un `301`, les navigateurs mémorisent la destination et ne vous interrogent plus. De quel code de statut avez-vous besoin si chaque visite doit compter ?

**C’est terminé quand** cent requêtes parallèles ajoutent exactement cent visites.

## Pour aller plus loin

- Des liens qui expirent
- Des codes personnalisés, avec une liste de mots réservés
- Une limite de débit par adresse IP
- Empaquetez le tout avec [Docker Compose](../../DevOps/Docker/modules/04-docker-compose.md)

## Questions auxquelles répondre dans votre README

1. Pourquoi avez-vous choisi cette base de données ?
2. Que se passe-t-il si quelqu’un raccourcit un lien vers votre propre raccourcisseur ?
3. Qu’est-ce qui céderait en premier avec mille fois plus de trafic ?

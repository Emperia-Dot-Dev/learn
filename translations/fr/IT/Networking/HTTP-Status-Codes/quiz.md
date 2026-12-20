---
translationOf: 56c5142a66fc
title: Codes de statut HTTP
description: Savez-vous distinguer un 401 d’un 403 ? Sept questions tirées du travail quotidien avec les API.
duration: 5 minutes
tags: HTTP, Web, API
---

Le premier chiffre donne la famille : `2xx` succès, `3xx` cherchez ailleurs, `4xx` la requête est en cause, `5xx` le serveur est en cause.

## Question 1

Une requête `POST` a créé un nouvel utilisateur. Quel statut convient le mieux ?

- [ ] `200 OK`
- [x] `201 Created`
- [ ] `204 No Content`

Explanation: `201` dit que quelque chose de nouveau existe, idéalement avec son adresse dans l’en-tête `Location`.

## Question 2

La requête ne contient aucune information d’authentification valide. Quel statut l’API doit-elle renvoyer ?

- [x] `401 Unauthorized`
- [ ] `403 Forbidden`
- [ ] `404 Not Found`

Explanation: Malgré son nom, `401` signifie *non authentifié* : nous ne savons pas qui vous êtes. `403` signifie que nous le savons, et que la réponse reste non.

## Question 3

Une page a changé d’adresse définitivement. Quel statut indique aux navigateurs et aux moteurs de recherche d’utiliser désormais la nouvelle ?

- [x] `301 Moved Permanently`
- [ ] `302 Found`
- [ ] `304 Not Modified`

Explanation: `302` est temporaire. `304` concerne le cache : la copie que vous avez déjà est toujours à jour.

## Question 4

Lesquels de ces statuts signifient que le *client* doit changer quelque chose avant de réessayer ?

- [x] `400 Bad Request`
- [ ] `500 Internal Server Error`
- [x] `422 Unprocessable Content`
- [ ] `503 Service Unavailable`

Explanation: Les codes `4xx` mettent en cause la requête. Après un `5xx`, exactement la même requête peut réussir plus tard.

## Question 5

Une API répond `429`. Que doit faire un client bien élevé ?

- [ ] Réessayer immédiatement, en boucle
- [x] Attendre, en respectant `Retry-After` s’il est présent
- [ ] Demander à l’utilisateur de se reconnecter

Explanation: `429 Too Many Requests` signale une limite de débit. Réessayer aussitôt ne fait qu’aggraver les choses.

## Question 6

Une requête échoue dans votre propre code à cause d’une exception non gérée. Quel statut est honnête ?

- [ ] `200` avec `{ "error": "..." }`
- [ ] `400 Bad Request`
- [x] `500 Internal Server Error`

Explanation: La supervision, les caches et les clients se fient tous au code de statut. Une erreur envoyée avec `200` est invisible pour eux.

## Question 7

Une API répond `418`. Que doit faire le client ?

- [ ] Réessayer plus tard
- [ ] Vérifier l’état du serveur
- [x] Autre chose

Explanation: `418` signifie *« Je suis une théière »* (« I’m a teapot »). Pour en savoir plus, consultez [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/418).

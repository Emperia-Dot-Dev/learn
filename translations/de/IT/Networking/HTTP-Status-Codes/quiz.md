---
translationOf: 56c5142a66fc
title: HTTP-Statuscodes
description: Kannst du 401 und 403 auseinanderhalten? Sieben Fragen aus dem Alltag mit APIs.
duration: 5 Minuten
tags: HTTP, Web, API
---

Die erste Ziffer verrät die Familie: `2xx` Erfolg, `3xx` woanders nachsehen, `4xx` der Fehler liegt bei der Anfrage, `5xx` der Fehler liegt beim Server.

## Question 1

Eine `POST`-Anfrage hat ein neues Benutzerkonto angelegt. Welcher Status passt am besten?

- [ ] `200 OK`
- [x] `201 Created`
- [ ] `204 No Content`

Explanation: `201` sagt, dass etwas Neues existiert. Idealerweise steht dessen Adresse im Header `Location`.

## Question 2

Die Anfrage enthält überhaupt keine gültigen Zugangsdaten. Welchen Status sollte die API zurückgeben?

- [x] `401 Unauthorized`
- [ ] `403 Forbidden`
- [ ] `404 Not Found`

Explanation: Trotz seines Namens bedeutet `401` *nicht authentifiziert*: Wir wissen nicht, wer du bist. `403` bedeutet, dass wir es wissen und die Antwort trotzdem Nein lautet.

## Question 3

Eine Seite ist dauerhaft umgezogen. Welcher Status sagt Browsern und Suchmaschinen, dass sie ab jetzt die neue Adresse verwenden sollen?

- [x] `301 Moved Permanently`
- [ ] `302 Found`
- [ ] `304 Not Modified`

Explanation: `302` ist vorübergehend. Bei `304` geht es um Caching: Die Kopie, die du schon hast, ist noch aktuell.

## Question 4

Welche Codes bedeuten, dass der *Client* etwas ändern sollte, bevor er es noch einmal versucht?

- [x] `400 Bad Request`
- [ ] `500 Internal Server Error`
- [x] `422 Unprocessable Content`
- [ ] `503 Service Unavailable`

Explanation: Codes der Form `4xx` verweisen auf die Anfrage. Nach einem `5xx` kann genau dieselbe Anfrage später erfolgreich sein.

## Question 5

Eine API antwortet mit `429`. Was sollte ein Client tun, der sich anständig verhält?

- [ ] Es in einer Schleife sofort wieder versuchen
- [x] Warten und `Retry-After` beachten, falls es vorhanden ist
- [ ] Um eine erneute Anmeldung bitten

Explanation: `429 Too Many Requests` ist ein Anfragelimit. Es sofort wieder zu versuchen, macht alles nur schlimmer.

## Question 6

Eine Anfrage scheitert in deinem eigenen Code an einer nicht abgefangenen Exception. Welcher Status ist ehrlich?

- [ ] `200` mit `{ "error": "..." }`
- [ ] `400 Bad Request`
- [x] `500 Internal Server Error`

Explanation: Monitoring, Caches und Clients verlassen sich alle auf den Statuscode. Ein Fehler, der mit `200` ankommt, ist für sie unsichtbar.

## Question 7

Eine API antwortet mit `418`. Was sollte der Client tun?

- [ ] Es später noch einmal versuchen
- [ ] Den Status des Servers prüfen
- [x] Etwas anderes

Explanation: `418` bedeutet *„Ich bin eine Teekanne“* („I’m a teapot“). Mehr dazu findest du bei [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/418).

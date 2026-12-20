---
translationOf: bedf6bf81ae3
title: Einen Link-Verkürzer bauen
description: Ein kleines Projekt mit echten Entscheidungen, rund um eine API, eine Datenbank, Weiterleitungen und Missbrauch.
duration: 1 bis 2 Wochenenden
tags: Web, API, SQL, Projekt
prerequisites:
  - Eine Backend-Sprache, in der du eine kleine API schreiben kannst
  - SQL-Grundlagen
---

# Einen Link-Verkürzer bauen

Mach aus `https://example.com/a/very/long/address` den kurzen Link `sho.rt/x7Kq2`. Das klingt banal, und gerade deshalb ist es ein gutes Projekt: Die erste Version dauert einen Nachmittag, und gleich danach beginnen die interessanten Fragen.

## Was du bauen wirst

| Anfrage | Antwort |
| --- | --- |
| `POST /links` mit `{ "url": "..." }` | `201` mit dem Kurzcode |
| `GET /:code` | Eine Weiterleitung zur ursprünglichen Adresse |
| `GET /links/:code/stats` | Die Anzahl der Aufrufe |

Sprache und Datenbank kannst du frei wählen.

## Meilenstein 1: Es funktioniert

Speichere die Links in einer einzigen Tabelle:

```sql
CREATE TABLE links (
    code       TEXT PRIMARY KEY,
    url        TEXT NOT NULL,
    visits     INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Fertig, wenn** du einen Link mit `curl` anlegen und im Browser öffnen kannst und dabei am richtigen Ziel landest.

## Meilenstein 2: Schlechte Eingaben werden abgelehnt

- Nimm nur Adressen mit `http:` und `https:` an. Was könnte bei `javascript:` schiefgehen?
- Antworte auf ungültige Eingaben mit `400` und einer hilfreichen Meldung und auf unbekannte Codes mit `404`.
- Begrenze die Länge der Adresse.

**Fertig, wenn** jede fehlerhafte Anfrage, die dir einfällt, eine klare Antwort bekommt und keine davon den Server zum Absturz bringt.

## Meilenstein 3: Die Codes sind gut

Mit 62 Zeichen (`a-z`, `A-Z`, `0-9`) und $n$ Stellen gibt es $62^n$ Codes. Für $n = 6$ sind das rund 57 Milliarden.

Zufällige Codes können trotzdem kollidieren, lange bevor sie ausgehen. Überlass die Entscheidung der Datenbank: Füg den Code ein, und versuch es mit einem neuen, falls der Primärschlüssel schon existiert.

> [!IMPORTANT]
> Prüfe nicht erst, ob es den Code gibt, um ihn danach einzufügen. Zwei Anfragen können die Prüfung im selben Moment bestehen.

**Fertig, wenn** du in einem Test eine Kollision erzwungen hast und die API damit zurechtgekommen ist.

## Meilenstein 4: Aufrufe zählen

```sql
UPDATE links SET visits = visits + 1 WHERE code = $1 RETURNING url;
```

Warum ist das besser, als die Zahl zu lesen, eins zu addieren und sie zurückzuschreiben? Sieh dir danach deine Weiterleitung an. Bei `301` merken sich Browser das Ziel und fragen dich nicht mehr. Welchen Statuscode brauchst du, wenn jeder Aufruf zählen soll?

**Fertig, wenn** hundert parallele Anfragen genau hundert Aufrufe hinzufügen.

## Wenn du weitermachen möchtest

- Links, die ablaufen
- Selbst gewählte Codes, mit einer Liste reservierter Wörter
- Ein Anfragelimit pro IP-Adresse
- Das Ganze mit [Docker Compose](../../DevOps/Docker/modules/04-docker-compose.md) verpacken

## Fragen, die deine README beantworten sollte

1. Warum hast du dich für diese Datenbank entschieden?
2. Was passiert, wenn jemand einen Link auf deinen eigenen Link-Verkürzer kürzt?
3. Was würde bei tausendmal so viel Verkehr zuerst versagen?

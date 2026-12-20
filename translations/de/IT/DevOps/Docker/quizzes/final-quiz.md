---
translationOf: 9f4a8422e5e5
title: Abschlussquiz
description: Dockerfiles, Caching und Compose. Schließe zuerst die Lektionen ab.
---

## Reihenfolge der Anweisungen

Du hast eine Zeile im Quellcode geändert. Bei welcher Version werden die Abhängigkeiten nicht neu installiert?

- [ ] Alles kopieren, dann installieren

  ```dockerfile
  COPY . .
  RUN npm ci
  ```

- [x] Die Manifestdateien kopieren, installieren, dann den Rest kopieren

  ```dockerfile
  COPY package*.json ./
  RUN npm ci
  COPY . .
  ```

Explanation: Eine Änderung macht die eigene Schicht und alle späteren ungültig. In der zweiten Version wird der Quellcode *nach* der Installation kopiert, deshalb bleibt die Installation im Cache.

## RUN und CMD

Was ist der Unterschied zwischen `RUN` und `CMD`?

- [x] `RUN` wird beim Bauen des Images ausgeführt, `CMD` beim Start eines Containers
- [ ] `RUN` wird beim Start eines Containers ausgeführt, `CMD` beim Bauen des Images
- [ ] Es sind zwei Schreibweisen derselben Anweisung

Explanation: Das Ergebnis von `RUN` wird Teil des Images. `CMD` hält nur den Standardbefehl fest.

## Dienstnamen

In Compose braucht der Dienst `web` die Datenbank im Dienst `db`, auf dem Standardport von PostgreSQL. Welche Adresse funktioniert?

- [ ] `localhost:5432`
- [x] `db:5432`
- [ ] `host:db:5432`

Explanation: Jeder Dienstname ist ein Hostname in dem privaten Netzwerk, das Compose anlegt. `localhost` wäre der Container `web` selbst.

## Geheime Daten

Wodurch wird ein Passwort für alle lesbar, die das Image haben?

- [x] `ENV DB_PASSWORD=hunter2` im Dockerfile
- [x] `.env` ins Image kopieren und in einem späteren `RUN` löschen
- [ ] `--env-file .env` an `docker run` übergeben

Explanation: Die Schichten eines Images sind dauerhaft. Eine Datei später zu löschen, versteckt sie nur in der endgültigen Ansicht. Die Schicht, mit der sie hinzukam, lässt sich weiterhin lesen. Werte, die du an `docker run` übergibst, gelangen nie ins Image.

## Mehrstufige Builds

Warum verwendet man mehr als ein `FROM` in einem Dockerfile?

- [ ] Um zwei Container aus einem Image zu starten
- [x] Um Build-Werkzeuge aus dem fertigen Image herauszuhalten
- [ ] Um mehrere Betriebssysteme gleichzeitig zu unterstützen

Explanation: Nur die letzte Stufe wird zum Image. Frühere Stufen dürfen so groß sein, wie sie müssen.

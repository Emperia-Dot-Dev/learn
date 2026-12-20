---
translationOf: e855c788aa49
title: Ein Dockerfile schreiben
description: Verpacke deine eigene Anwendung in ein kleines Image, das sich schnell neu bauen lässt.
---

# Ein Dockerfile schreiben

Ein **Dockerfile** ist ein Rezept. Jede Anweisung ergänzt das Image, und `docker build` arbeitet sie von oben nach unten ab.

## Eine erste Version

Hier ist ein kleiner Node.js-Server:

```js title="server.js"
import { createServer } from "node:http";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`Hello from ${process.env.HOSTNAME}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

Und ein Dockerfile, das ihn verpackt:

```dockerfile title="Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

| Anweisung | Zweck |
| --- | --- |
| `FROM` | Das Image, auf dem deines aufbaut |
| `WORKDIR` | Der Ordner, in dem die folgenden Anweisungen ausgeführt werden |
| `COPY` | Dateien aus deinem Projekt ins Image holen |
| `RUN` | Einen Befehl *beim Bauen* ausführen und das Ergebnis behalten |
| `USER` | Ab hier nicht mehr als root arbeiten |
| `EXPOSE` | Den Port dokumentieren; veröffentlicht wird er dadurch nicht |
| `CMD` | Der Befehl, der *beim Start eines Containers* ausgeführt wird |

Bau das Image und starte es:

```bash
docker build --tag hello-server .
docker run --rm --publish 3000:3000 hello-server
```

## Warum die Reihenfolge zählt

Jede Anweisung erzeugt eine **Schicht** (englisch „layer“), und Docker verwendet eine Schicht wieder, wenn sich nichts geändert hat, wovon sie abhängt. Sobald sich eine Schicht ändert, werden sie und alle folgenden neu gebaut.

Deshalb werden die Abhängigkeiten *vor* dem Quellcode kopiert und installiert:

```dockerfile title="Slow: any edit reinstalls everything" {1,2}
COPY . .
RUN npm ci --omit=dev
```

```dockerfile title="Fast: npm ci only reruns when the dependencies change" {1,2}
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
```

## Unerwünschte Dateien draußen lassen

`COPY . .` kopiert alles, auch geheime Zugangsdaten und den Ordner `node_modules` deines eigenen Rechners. Liste auf, was draußen bleiben soll:

```text title=".dockerignore"
node_modules
.git
.env
*.log
```

> [!CAUTION]
> Schreib niemals Passwörter oder API-Schlüssel in ein Dockerfile. Wer das Image hat, kann alle Schichten lesen, selbst wenn eine spätere Anweisung die Datei löscht. Übergib geheime Daten erst beim Start des Containers.

## In mehreren Stufen bauen

Compiler und Testwerkzeuge braucht man, um eine Anwendung zu *bauen*, aber nicht, um sie auszuführen. Ein mehrstufiger Build (englisch „multi-stage build“) verwendet sie in einer Stufe und kopiert nur das Ergebnis in die nächste:

```dockerfile title="Dockerfile"
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

Das fertige Image enthält nginx und deine gebauten Dateien. Node.js, der Quellcode und alle Abhängigkeiten für die Entwicklung bleiben zurück.

## Probier es selbst

1. Bau `hello-server` zweimal hintereinander. Welche Schritte sind mit `CACHED` markiert?
2. Ändere die Begrüßung in `server.js` und bau noch einmal. Was wird jetzt neu gebaut?
3. Verschiebe `COPY . .` über `RUN npm ci` und wiederhole den Versuch. Vergleiche die Zeiten.

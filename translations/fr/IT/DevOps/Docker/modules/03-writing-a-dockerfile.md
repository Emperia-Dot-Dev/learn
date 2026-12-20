---
translationOf: e855c788aa49
title: Écrire un Dockerfile
description: Empaquetez votre propre application dans une petite image qui se reconstruit vite.
---

# Écrire un Dockerfile

Un **Dockerfile** est une recette. Chaque instruction ajoute quelque chose à l’image, et `docker build` les suit de haut en bas.

## Une première version

Voici un petit serveur Node.js :

```js title="server.js"
import { createServer } from "node:http";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`Hello from ${process.env.HOSTNAME}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

Et un Dockerfile qui l’empaquette :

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

| Instruction | Rôle |
| --- | --- |
| `FROM` | L’image de départ |
| `WORKDIR` | Le dossier dans lequel s’exécutent les instructions suivantes |
| `COPY` | Copier des fichiers de votre projet dans l’image |
| `RUN` | Exécuter une commande *pendant la construction* et garder le résultat |
| `USER` | Ne plus s’exécuter en tant que root |
| `EXPOSE` | Documenter le port ; cela ne le publie pas |
| `CMD` | La commande à exécuter *quand un conteneur démarre* |

Construisez-la et lancez-la :

```bash
docker build --tag hello-server .
docker run --rm --publish 3000:3000 hello-server
```

## Pourquoi l’ordre est important

Chaque instruction produit une **couche**, et Docker réutilise une couche quand rien de ce dont elle dépend n’a changé. Dès qu’une couche change, elle est reconstruite, ainsi que toutes celles qui la suivent.

C’est pourquoi les dépendances sont copiées et installées *avant* le code source :

```dockerfile title="Slow: any edit reinstalls everything" {1,2}
COPY . .
RUN npm ci --omit=dev
```

```dockerfile title="Fast: npm ci only reruns when the dependencies change" {1,2}
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
```

## Laisser de côté les fichiers inutiles

`COPY . .` copie tout, y compris les secrets et le dossier `node_modules` de votre propre machine. Dressez la liste de ce qu’il faut exclure :

```text title=".dockerignore"
node_modules
.git
.env
*.log
```

> [!CAUTION]
> Ne mettez jamais de mots de passe ni de clés d’API dans un Dockerfile. Toute personne qui possède l’image peut en lire les couches, même si une instruction ultérieure supprime le fichier. Transmettez les secrets au démarrage du conteneur.

## Construire par étapes

Les compilateurs et les outils de test servent à *construire* une application, pas à la faire tourner. Un build multi-étapes les utilise dans une étape et ne copie que le résultat dans la suivante :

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

L’image finale contient nginx et vos fichiers construits. Node.js, le code source et toutes les dépendances de développement restent derrière.

## À vous de jouer

1. Construisez `hello-server` deux fois de suite. Quelles étapes sont marquées `CACHED` ?
2. Changez le message d’accueil dans `server.js` et reconstruisez. Qu’est-ce qui est reconstruit cette fois ?
3. Placez `COPY . .` au-dessus de `RUN npm ci` et recommencez. Comparez les durées.

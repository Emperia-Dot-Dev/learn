---
translationOf: ffe39ade6d49
title: Publier une image
description: Publiez une image Docker sur GitHub Container Registry chaque fois que les tests passent sur main, avec le seul jeton que GitHub donne à chaque job.
---

# Publier une image

Jusqu’ici, le workflow répond à une question : cette modification est-elle bonne ? La livraison continue pose la suivante : où est le build que je peux lancer ? Dans cette leçon, chaque push sur `main` qui passe les tests publie une image Docker du serveur.

## Le serveur et son Dockerfile

Ajoutez le serveur du cours Les bases de Docker, qui utilise maintenant la fonction testée, et le Dockerfile de sa leçon [Écrire un Dockerfile](../../Docker/modules/03-writing-a-dockerfile.md). Copiez aussi son `.dockerignore`, pour que `node_modules` et `.git` restent hors de l’image.

```js title="server.js"
import { createServer } from "node:http";
import { greet } from "./greet.js";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`${greet(process.env.HOSTNAME)}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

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

Construisez l’image et lancez-la une fois avec `docker build` et `docker run`, comme dans ce cours. Un Dockerfile qui échoue sur votre machine échouera aussi sur le runner, simplement plus lentement.

## Décider quand chaque job s’exécute

Ajoutez les tags de version aux déclencheurs. Ils servent à la leçon suivante, mais le job de l’image doit déjà savoir les traiter :

```yaml title=".github/workflows/ci.yml"
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
```

Chaque événement remplit le contexte `github` avec des valeurs différentes :

| Ce qui s’est passé | `github.event_name` | `github.ref` |
| --- | --- | --- |
| Une pull request, numéro 12 | `pull_request` | `refs/pull/12/merge` |
| Un push sur `main` | `push` | `refs/heads/main` |
| Un push du tag `v1.0.0` | `push` | `refs/tags/v1.0.0` |

Un job qui a un `if:` ne s’exécute que si sa condition est vraie. Les pull requests doivent être testées mais jamais publiées, donc le job de l’image vérifie `github.event_name == 'push'`. Un job qui ne s’exécute pas est marqué comme sauté, ce qui ne fait pas échouer l’exécution.

## Le job de l’image

Ajoutez ce job sous `jobs:` dans `ci.yml` :

```yaml title=".github/workflows/ci.yml"
  image:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

- GitHub Container Registry, `ghcr.io`, accepte le `GITHUB_TOKEN` du job lui-même, donc il n’y a aucun mot de passe à créer ni à stocker. Le jeton a le droit de pousser parce que ce job demande `packages: write`. `contents: read` est répété parce que la liste du job remplace celle du workflow.
- `setup-buildx-action` prépare BuildKit, l’outil de build que Docker recommande pour construire en CI.
- `metadata-action` détermine les noms de l’image. Un push sur `main` donne `main`, et `sha-` suivi de l’empreinte courte du commit. Le tag `v1.2.0` donne `1.2.0`, `latest` et le tag `sha-`. Elle écrit aussi le nom de l’image en minuscules, ce que Docker exige et que les noms d’utilisateur GitHub ne garantissent pas.
- `id: meta` donne un nom à l’étape, pour qu’une étape suivante puisse lire ses résultats sous la forme `steps.meta.outputs.tags`.
- `build-push-action` construit le Dockerfile qui se trouve dans `.` et pousse tous les tags.

Après le premier push sur `main`, l’image apparaît sous **Packages** dans votre profil, liée au dépôt. Vérifiez sa visibilité dans les réglages du package : tout le monde peut télécharger une image publique, alors qu’une image privée demande de se connecter.

## À vous de jouer

1. Poussez sur `main`, et ouvrez le package. Quels tags l’image a-t-elle ?
2. Ouvrez une pull request. Quels jobs s’exécutent, et lesquels sont sautés ?
3. Retirez `packages: write` du job de l’image et poussez sur `main`. Quelle étape échoue maintenant, et pourquoi ?

Ensuite : [déployer une version](05-deploying-a-release.md).

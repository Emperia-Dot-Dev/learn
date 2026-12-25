---
title: Publishing an image
description: Publish a Docker image to GitHub Container Registry whenever the tests pass on main, using only the token that GitHub gives every job.
---

# Publishing an image

So far the workflow answers one question: is this change good? Continuous delivery asks the next one: where is the build that I can run? In this lesson, every push to `main` that passes the tests publishes a Docker image of the server.

## The server and its Dockerfile

Add the server from Docker Fundamentals, now using the tested function, and the Dockerfile from its lesson [Writing a Dockerfile](../../Docker/modules/03-writing-a-dockerfile.md). Copy its `.dockerignore` as well, so that `node_modules` and `.git` stay out of the image.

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

Build and run it once with `docker build` and `docker run`, as in that course. A Dockerfile that fails on your machine will fail on the runner too, only more slowly.

## Decide when each job runs

Add version tags to the triggers. They are for the next lesson, but the image job should already handle them:

```yaml title=".github/workflows/ci.yml"
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
```

Each event fills the `github` context with different values:

| What happened | `github.event_name` | `github.ref` |
| --- | --- | --- |
| A pull request, number 12 | `pull_request` | `refs/pull/12/merge` |
| A push to `main` | `push` | `refs/heads/main` |
| A push of the tag `v1.0.0` | `push` | `refs/tags/v1.0.0` |

A job with an `if:` runs only when its condition is true. Pull requests must be tested but never published, so the image job checks `github.event_name == 'push'`. A job that does not run is marked as skipped, which does not fail the run.

## The image job

Add this job under `jobs:` in `ci.yml`:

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

- GitHub Container Registry, `ghcr.io`, accepts the job's own `GITHUB_TOKEN`, so there is no password to create or store. The token may push because this job asks for `packages: write`. `contents: read` is repeated because the job's list replaces the workflow's.
- `setup-buildx-action` prepares BuildKit, the builder that Docker recommends for building in CI.
- `metadata-action` works out the names of the image. A push to `main` gives `main` and `sha-` followed by the short commit hash. The tag `v1.2.0` gives `1.2.0`, `latest` and the `sha-` tag. It also writes the image name in lowercase, which Docker requires and GitHub user names do not guarantee.
- `id: meta` names the step, so that a later step can read its results as `steps.meta.outputs.tags`.
- `build-push-action` builds the Dockerfile in `.` and pushes every tag.

After the first push to `main`, the image appears under **Packages** on your profile, linked to the repository. Check its visibility in the package settings: anyone can pull a public image, while a private one needs a login.

## Try it yourself

1. Push to `main`, and open the package. Which tags does the image have?
2. Open a pull request. Which jobs run, and which are skipped?
3. Remove `packages: write` from the image job and push to `main`. Which step fails now, and why?

Next: [deploying a release](05-deploying-a-release.md).

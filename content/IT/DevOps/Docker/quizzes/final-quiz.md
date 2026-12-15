---
title: Final quiz
description: Dockerfiles, caching and Compose. Finish the lessons first.
type: quiz
order: 2
---

## Order of instructions

You changed one line of source code. Which version avoids reinstalling the dependencies?

- [ ] Copy everything, then install

  ```dockerfile
  COPY . .
  RUN npm ci
  ```

- [x] Copy the manifests, install, then copy the rest

  ```dockerfile
  COPY package*.json ./
  RUN npm ci
  COPY . .
  ```

Explanation: A change invalidates its own layer and all later ones. In the second version the source code is copied *after* the install, so the install stays cached.

## RUN and CMD

What is the difference between `RUN` and `CMD`?

- [x] `RUN` executes while the image is built, `CMD` when a container starts
- [ ] `RUN` executes when a container starts, `CMD` while the image is built
- [ ] They are two spellings of the same instruction

Explanation: The result of `RUN` becomes part of the image. `CMD` only records the default command.

## Service names

In Compose, the `web` service needs the database in the `db` service, on PostgreSQL's default port. Which address works?

- [ ] `localhost:5432`
- [x] `db:5432`
- [ ] `host:db:5432`

Explanation: Every service name is a hostname on the private network that Compose creates. `localhost` would be the `web` container itself.

## Secrets

Which of these expose a password to anyone who has the image?

- [x] `ENV DB_PASSWORD=hunter2` in the Dockerfile
- [x] Copying `.env` into the image and deleting it in a later `RUN`
- [ ] Passing `--env-file .env` to `docker run`

Explanation: Image layers are permanent. Deleting a file later only hides it in the final view, and the layer that added it can still be read. Values passed to `docker run` never enter the image.

## Multi-stage builds

Why use more than one `FROM` in a Dockerfile?

- [ ] To run two containers from one image
- [x] To leave build tools out of the final image
- [ ] To support several operating systems at once

Explanation: Only the last stage becomes the image. Earlier stages can be as heavy as they need to be.

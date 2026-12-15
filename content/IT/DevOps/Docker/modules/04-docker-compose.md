---
title: Docker Compose
description: Describe an application made of several containers in one file, and start it with one command.
---

# Docker Compose

Real applications have parts: a web server, a database, perhaps a cache. Starting each with its own long `docker run` command is tedious and easy to get wrong. **Compose** puts the whole set-up in a file.

## A web app and its database

```yaml title="compose.yaml"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:example@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: example
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:
```

You can [download this file](../compose.yaml) and adapt it. Then, from the folder that contains it:

```bash
docker compose up --detach    # build, create and start everything
docker compose logs --follow  # combined logs
docker compose down           # stop and remove the containers
```

`down` keeps named volumes, so the database survives. Add `--volumes` to delete them as well.

## Containers find each other by name

Look at the address in `DATABASE_URL`: the host is simply `db`. Compose puts all services on a private network where **each service name is a hostname**.

That is also why the database has no `ports` section. The web service reaches it over the private network, and nothing outside needs to.

> [!IMPORTANT]
> Inside a container, `localhost` means *that container*, not your machine and not the other services. Using `localhost` where a service name belongs is the most common Compose mistake.

## Waiting until a service is ready

A started container is not necessarily a ready one. PostgreSQL needs a moment before it accepts connections. The `healthcheck` tells Docker how to test it, and `condition: service_healthy` makes `web` wait for a passing result.

## Try it yourself

1. Add a `cache` service that uses the `redis:8-alpine` image.
2. From the `web` service, which hostname and port would you connect to? Redis listens on 6379.
3. Run `docker compose down`, then `up` again. Is the database still populated?

When you are done, check what you remember with the [quiz](../quizzes/quiz.md).

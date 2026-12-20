---
translationOf: 86129d4a6b56
title: Docker Compose
description: Describe en un solo archivo una aplicación formada por varios contenedores e iníciala con un solo comando.
---

# Docker Compose

Las aplicaciones reales tienen partes: un servidor web, una base de datos, quizá una caché. Iniciar cada una con su propio y largo comando `docker run` es tedioso, y es fácil equivocarse. **Compose** reúne toda la configuración en un archivo.

## Una aplicación web y su base de datos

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

Puedes [descargar este archivo](../compose.yaml) y adaptarlo. Después, desde la carpeta que lo contiene:

```bash
docker compose up --detach    # build, create and start everything
docker compose logs --follow  # combined logs
docker compose down           # stop and remove the containers
```

`down` conserva los volúmenes con nombre, así que la base de datos sobrevive. Añade `--volumes` para borrarlos también.

## Los contenedores se encuentran por su nombre

Fíjate en la dirección de `DATABASE_URL`: el host es simplemente `db`. Compose pone todos los servicios en una red privada en la que **el nombre de cada servicio es un nombre de host**.

Por eso tampoco hay una sección `ports` en la base de datos. El servicio web llega a ella por la red privada, y nada de fuera necesita hacerlo.

> [!IMPORTANT]
> Dentro de un contenedor, `localhost` significa *ese contenedor*, no tu máquina ni los demás servicios. Usar `localhost` donde corresponde el nombre de un servicio es el error más común con Compose.

## Esperar a que un servicio esté listo

Que un contenedor se haya iniciado no significa que esté listo. PostgreSQL necesita un momento antes de aceptar conexiones. El `healthcheck` le dice a Docker cómo comprobarlo, y `condition: service_healthy` hace que `web` espere a que el resultado sea correcto.

## Pruébalo tú

1. Añade un servicio `cache` que use la imagen `redis:8-alpine`.
2. Desde el servicio `web`, ¿a qué nombre de host y a qué puerto te conectarías? Redis escucha en el 6379.
3. Ejecuta `docker compose down` y después `up` otra vez. ¿La base de datos conserva sus datos?

Cuando termines, comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

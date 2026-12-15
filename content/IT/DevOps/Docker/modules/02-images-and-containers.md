---
title: Images and containers
description: The life cycle of a container, and where its data goes.
---

# Images and containers

An **image** is a read-only package of files plus a little configuration: which command to start, which variables to set. A **container** is a running instance of an image.

If you have written object-oriented code, the relationship will feel familiar. The image is the class and the container is the object. One image can back any number of containers.

## The life cycle

```mermaid
stateDiagram-v2
    [*] --> Created: docker create
    Created --> Running: docker start
    [*] --> Running: docker run
    Running --> Exited: docker stop, or the process ends
    Exited --> Running: docker start
    Exited --> [*]: docker rm
```

A container lives exactly as long as its main process. When that process ends, the container stops, but it still exists on disk until you remove it.

```bash
docker ps          # running containers
docker ps --all    # including the stopped ones
docker images      # images stored on this machine
```

## Looking inside

Three commands answer most questions about a misbehaving container:

```bash
docker logs --follow web     # what is it printing?
docker exec -it web sh       # open a shell inside it
docker inspect web           # every detail, as JSON
```

`docker exec` starts an *additional* process in a running container. Leaving that shell does not stop the container.

## Containers are disposable

Anything a container writes goes to a thin layer that belongs to that container alone. Remove the container and the layer goes with it.

That is a feature: you can always throw a container away and start a clean one. It also means that a database needs somewhere else to keep its files.

### Volumes

A **volume** is storage managed by Docker that outlives any container:

```bash
docker volume create pgdata
docker run --detach --name db \
  --env POSTGRES_PASSWORD=example \
  --volume pgdata:/var/lib/postgresql/data \
  postgres:17
```

Remove the `db` container, start another with the same `--volume`, and the data is still there.

### Bind mounts

A **bind mount** shows a folder from your machine inside the container. It is ideal during development, because edits appear immediately:

```bash
docker run --rm --publish 8080:80 \
  --volume "$(pwd)/site:/usr/share/nginx/html:ro" \
  nginx:alpine
```

`:ro` makes the folder read-only for the container, and `--rm` removes the container as soon as it stops.

> [!WARNING]
> `docker system prune --volumes` and `docker volume rm` delete data for good. Check what is in a volume before you remove it.

## Try it yourself

1. Start the nginx container from the bind mount example with a `site/index.html` of your own.
2. Edit the file and reload the page.
3. Stop the container, then run `docker ps --all`. Why is it not in the list?

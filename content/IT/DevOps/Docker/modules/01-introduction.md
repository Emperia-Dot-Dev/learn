---
title: Introduction to containers
description: What a container is, what it is not, and how to run your first one.
---

# Introduction to containers

A **container** is an ordinary process running on your computer, with one difference: the operating system shows it a private view of the world. It has its own files, its own network and its own list of processes, and it cannot see yours.

## Containers are not virtual machines

Both isolate software, but at different levels. A virtual machine emulates hardware and boots a complete operating system. A container shares the kernel that is already running.

| | Container | Virtual machine |
| --- | --- | --- |
| Isolates | A process | A whole computer |
| Kernel | Shared with the host | Its own |
| Starts in | Usually under a second | Seconds to minutes |
| Typical size | Megabytes | Gigabytes |

Because the kernel is shared, Linux containers need a Linux kernel. On macOS and Windows, Docker Desktop quietly runs a small Linux virtual machine for them.

## Run your first container

```bash
docker run hello-world
```

Docker prints a short message. Behind it, four things happened:

```mermaid
sequenceDiagram
    participant You
    participant Daemon as Docker daemon
    participant Hub as Docker Hub
    You->>Daemon: docker run hello-world
    Daemon->>Daemon: Is the image here? No.
    Daemon->>Hub: Pull hello-world
    Hub-->>Daemon: Image layers
    Daemon->>You: Start container, show its output
```

Run the same command again. This time there is no download, because the image is now stored on your machine.

## Something more useful

A web server is a better example, since it keeps running:

```bash
docker run --detach --publish 8080:80 --name web nginx:alpine
```

Open <http://localhost:8080> and you should see the nginx welcome page. Piece by piece:

- `--detach` runs the container in the background and gives your terminal back.
- `--publish 8080:80` connects port 8080 on your machine to port 80 inside the container. The order is always **host:container**.
- `--name web` gives it a name, so that you can refer to it later.
- `nginx:alpine` is the image: the name, then a *tag* that selects a version.

Stop it and remove it when you are done:

```bash
docker stop web
docker rm web
```

> [!NOTE]
> Short flags do the same thing: `docker run -d -p 8080:80 --name web nginx:alpine`. This course spells them out until they are familiar.

## Try it yourself

1. Start the nginx container again, this time on port 3000 of your machine.
2. Start a *second* nginx container on port 3001, without stopping the first.
3. What has to be different between the two commands, and why?

Next: [what an image really is](02-images-and-containers.md).

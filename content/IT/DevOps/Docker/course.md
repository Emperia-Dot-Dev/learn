---
title: Docker Fundamentals
description: Package an application with everything it needs, and run it the same way on any machine.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 3 hours
license: CC BY 4.0
featured: true
tags:
  - Docker
  - Containers
  - DevOps
objectives:
  - Explain what a container is, and how it differs from a virtual machine
  - Run, inspect and stop containers from the command line
  - Write a Dockerfile that builds a small, cache-friendly image
  - Describe an application made of several containers with Docker Compose
prerequisites:
  - Basic use of a terminal
  - Docker Desktop, or Docker Engine on Linux
---

# Docker Fundamentals

"It works on my machine" is a joke because everyone has lived it. The code is the same, but the language version, the system libraries or an environment variable is not.

Docker solves this by shipping the code *together with* its environment. You build an **image** once, and every machine that runs it gets the same files, the same versions and the same start command.

## How this course works

Read the lessons in order the first time. Each one is short and ends with something to try in your own terminal. Typing the commands teaches far more than reading them.

| Part | You will |
| --- | --- |
| [Introduction](modules/01-introduction.md) | Run your first container and understand what happened |
| [Images and containers](modules/02-images-and-containers.md) | Manage the life cycle of containers, and keep their data |
| [Writing a Dockerfile](modules/03-writing-a-dockerfile.md) | Package your own application |
| [Docker Compose](modules/04-docker-compose.md) | Run several containers as one application |

Keep the [command reference](docker-command-reference.pdf) open next to your terminal. It fits on one page.

## The big picture

You type commands into the Docker **client**. It sends them to the Docker **daemon**, a background program that does the work: building images, downloading them from a **registry** and starting containers.

![The Docker client sends commands to the Docker daemon on the host. The daemon pulls images from a registry and starts containers from them.](docker-architecture.png)

> [!TIP]
> Check that Docker is ready before you start. `docker version` should print both a *Client* and a *Server* section. If *Server* is missing, the daemon is not running.

---
title: Terraform Fundamentals
description: Describe your infrastructure in code, review every change before it happens, and rebuild it the same way every time.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Terraform
  - Infrastructure as code
  - DevOps
objectives:
  - Explain what infrastructure as code is, and why a declarative tool is safe to run again
  - Create, change and destroy real resources with init, plan, apply and destroy
  - Read a plan, and know what the state file is and how to protect it
  - Reuse code with variables and modules, and share state with a team safely
prerequisites:
  - Basic use of a terminal
  - The Docker Fundamentals course, or equivalent experience
  - Docker Desktop, or Docker Engine on Linux
---

# Terraform Fundamentals

Most infrastructure starts with someone clicking through a web console. It works, until you need the same set-up a second time, or someone asks what changed last Tuesday. Nobody remembers which boxes were ticked.

Terraform lets you **write down** the infrastructure you want, in plain text files. It shows you what it is about to change, makes the change, and remembers what it created. The files go into Git like any other code, so every change can be reviewed, repeated and undone.

## How this course works

Read the lessons in order. Each one builds on the previous one and ends with something to try. You do not need a cloud account: Terraform will create real images and containers in the Docker on your machine. What you learn carries over to any cloud, because only the names of the resources change. If containers are new to you, take [Docker Fundamentals](../Docker/course.md) first.

| Part | You will |
| --- | --- |
| [Infrastructure as code](modules/01-infrastructure-as-code.md) | Install Terraform and create your first resources |
| [Resources, providers and state](modules/02-resources-providers-and-state.md) | Read a plan, and understand what Terraform remembers |
| [Variables and outputs](modules/03-variables-and-outputs.md) | Give a configuration inputs, and keep passwords out of it |
| [Many copies and modules](modules/04-many-copies-and-modules.md) | Package code once and reuse it |
| [Working in a team](modules/05-working-in-a-team.md) | Share state safely, and check every change automatically |

## The big picture

You write **configuration** in `.tf` files. Terraform compares it with its **state**, the record of what it created last time, and works out a plan. **Providers** are plugins that turn the plan into calls to a real API: Docker in this course, but just as well AWS, Azure, Kubernetes or GitHub.

```mermaid
flowchart LR
    Code[".tf files"] --> Terraform
    State[("State")] <--> Terraform
    Terraform --> Provider["Provider plugin"]
    Provider --> API["API: Docker, AWS, GitHub..."]
```

> [!TIP]
> Check that Docker is ready before you start. `docker version` should print both a *Client* and a *Server* section.

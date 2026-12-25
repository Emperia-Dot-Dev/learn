---
title: CI/CD with GitHub Actions
description: Test every change automatically, and publish a Docker image of your application when the tests pass.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - GitHub Actions
  - CI/CD
  - DevOps
objectives:
  - Explain what continuous integration and delivery are, and write a workflow from scratch
  - Test every push and pull request on several Node.js versions, with the dependencies cached
  - Protect secrets, limit what the GITHUB_TOKEN can do, and recognise script injection
  - Publish a Docker image to GitHub Container Registry and deploy it after an approval
prerequisites:
  - Basic use of Git (commit, branch, push) and a GitHub account
  - Node.js 24 or later on your computer, to run the example project
  - The Docker Fundamentals course, or equivalent experience, for the last two lessons
---

# CI/CD with GitHub Actions

Most teams have merged a change that broke the main branch. Nobody meant to: someone forgot to run the tests, or ran them on a different version of the language than the server uses.

GitHub Actions takes the forgetting out of it. You describe the checks once, in a file next to your code, and GitHub runs them on a clean machine for every push and every pull request. When they pass, the same file can package your application and ship it.

## How this course works

You will build one workflow, piece by piece, for the small Node.js server from [Docker Fundamentals](../Docker/course.md). By the end it checks the formatting, runs the tests on two Node.js versions, publishes a Docker image and deploys a release once someone approves it.

To follow along, create a new **public** repository on GitHub. Standard runners are free for public repositories, and every feature used here is available to them on the free plan.

| Part | You will |
| --- | --- |
| [What CI/CD is](modules/01-what-is-ci-cd.md) | Write your first workflow and read its logs |
| [Testing every change](modules/02-testing-every-change.md) | Run the tests on each push and pull request, on several Node.js versions |
| [Secrets and security](modules/03-secrets-and-security.md) | Use secrets, limit the token, and keep untrusted text out of your scripts |
| [Publishing an image](modules/04-publishing-an-image.md) | Publish a Docker image to GitHub Container Registry when the tests pass |
| [Deploying a release](modules/05-deploying-a-release.md) | Keep test reports, avoid overlapping runs, and deploy behind an approval |

## The big picture

Something happens in your repository: a push, a pull request, a click on a button. That is an **event**. GitHub looks for **workflows** in `.github/workflows/` that listen for it, and starts a **run** of each one. A workflow is made of **jobs**, and each job runs its **steps** one after the other on its own **runner**, a virtual machine that exists only for that job.

This is the workflow you will have at the end of the course. Each box is a job:

```mermaid
flowchart LR
    Event["Push or pull request"] --> Format["format"]
    Format --> Test24["test (24)"]
    Format --> Test26["test (26)"]
    Test24 --> Image["image: publish to ghcr.io"]
    Test26 --> Image
    Image --> Approval{"Approved?"}
    Approval -- yes --> Deploy["deploy"]
```

Every pull request goes through `format` and both `test` jobs, and the result comes back to it as a green check mark or a red cross. Only pushes to `main` and version tags go on to publish an image, and only version tags are deployed, after a person has approved them.

> [!TIP]
> Workflows are YAML, where one wrong indent changes the meaning. The first lesson shows how to check a file on your own machine before you push it.

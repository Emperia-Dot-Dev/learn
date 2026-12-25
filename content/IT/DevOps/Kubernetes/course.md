---
title: Kubernetes Fundamentals
description: Run containers on a cluster that keeps them running, scales them and updates them without downtime.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Kubernetes
  - Containers
  - DevOps
objectives:
  - Explain what a cluster does for you, and what the control plane and the nodes are for
  - Run an application with a Deployment, then scale it, update it and roll it back
  - Connect Pods to each other and to your machine with Services
  - Configure an application with ConfigMaps, Secrets, health checks and resource limits
prerequisites:
  - The Docker Fundamentals course, or experience running containers
  - Docker Desktop, or Docker Engine on Linux
  - Basic use of a terminal
---

# Kubernetes Fundamentals

Docker makes it easy to run a container on one machine. Running an application for real asks for more: several copies, so that one crash does not take it down; updates without downtime; and someone who restarts the process when it dies in the middle of the night.

Kubernetes is that someone. You describe the result you want, such as "three copies of this image, reachable under the name `web`", and it works without pause to make the cluster match that description, whether the cluster has one machine or hundreds.

## How this course works

Each lesson builds on the one before, so read them in order. From the second lesson on, they all use the same small web application, and every step is something to type into your own terminal. You do not need a cloud account: the first lesson starts a cluster on your machine, inside Docker. If images, containers and ports are new to you, take [Docker Fundamentals](../Docker/course.md) first.

| Part | You will |
| --- | --- |
| [Why Kubernetes](modules/01-why-kubernetes.md) | Start a local cluster and run your first Pod |
| [Deployments](modules/02-deployments.md) | Keep several copies running, scale them, update them and roll back |
| [Services and networking](modules/03-services-and-networking.md) | Give Pods a stable name, and reach them from your machine |
| [Configuration and Secrets](modules/04-configuration-and-secrets.md) | Pass settings and passwords to containers without rebuilding the image |
| [Health, resources and namespaces](modules/05-health-resources-and-namespaces.md) | Let the cluster detect failures, share its capacity, and keep applications apart |

A short quiz follows the second lesson, and a final quiz closes the course.

> [!NOTE]
> The examples were tested with Kubernetes 1.37 on kind 0.33, and with kubectl 1.37 and 1.38. Later versions behave the same way, though some output may look slightly different.

## The big picture

A Kubernetes **cluster** is a group of machines, called **nodes**, run by a **control plane**. You never log in to a node to start a container. You send a description of what you want to the control plane's **API server**, using the `kubectl` command, and the cluster does the rest.

```mermaid
flowchart LR
    You["You, with kubectl"] --> API
    subgraph CP["Control plane"]
        API["API server"] <--> Store[("etcd")]
        Scheduler --> API
        Controllers["Controllers"] --> API
    end
    subgraph N1["Node"]
        K1["kubelet"] --> P1["Pods"]
    end
    subgraph N2["Node"]
        K2["kubelet"] --> P2["Pods"]
    end
    API <--> K1
    API <--> K2
```

The API server stores your description in **etcd**, a small database. The **scheduler** picks a node for each new Pod. On that node, the **kubelet** has the containers started and reports back. **Controllers** watch all the time, and as soon as what is running differs from what you asked for, they fix the difference.

That loop of comparing and fixing is the idea that the rest of the course builds on.

---
title: Monitoring with Prometheus and Grafana
description: Measure what your applications and servers are doing, see it on a dashboard, and get an alert before your users notice a problem.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Prometheus
  - Grafana
  - Monitoring
  - DevOps
objectives:
  - Explain how Prometheus collects metrics, and what metrics tell you that logs do not
  - Add counters and histograms to an application, and avoid labels that explode
  - Write PromQL queries for request rates, error ratios and percentiles
  - Set up alerting rules, Alertmanager and a Grafana dashboard that are all kept in files
prerequisites:
  - The Docker Fundamentals course, or experience with Docker Compose
  - Docker Desktop, or Docker Engine on Linux
  - Basic use of a terminal
---

# Monitoring with Prometheus and Grafana

Your application is running. Is it healthy? How many requests does it answer per second, how many of them fail, and how long do the slow ones take? If the only way to find out is a message from an unhappy user, you are not monitoring it yet.

**Prometheus** answers these questions with numbers. Every few seconds it collects measurements from your programs and servers and keeps them as time series. You can query them, draw them in **Grafana**, and write rules that warn you when something goes wrong.

## How this course works

Read the lessons in order. They all build one small project, a folder with a Docker Compose file that grows from one container to five. Every step is something to type into your own terminal, so you do not need a server or a cloud account.

| Part | You will |
| --- | --- |
| [Why monitor](modules/01-why-monitor.md) | Run Prometheus and an exporter, and read your first metrics |
| [Instrumenting an application](modules/02-instrumenting-an-application.md) | Add counters and a histogram to a small Node.js app |
| [Querying with PromQL](modules/03-querying-with-promql.md) | Turn raw counters into rates, ratios and percentiles |
| [Alerts](modules/04-alerts.md) | Write alerting rules, and route notifications with Alertmanager |
| [Dashboards with Grafana](modules/05-dashboards-with-grafana.md) | Provision a data source and a dashboard from files |

The demo application comes from the same world as [Docker Fundamentals](../Docker/course.md): a few lines of Node.js in a container. Take that course first if Compose files are new to you. You do not need to know JavaScript to follow along.

## The big picture

Prometheus *pulls*: it visits each **target** on a schedule and reads a page of numbers from it. Everything else is built around that:

```mermaid
flowchart LR
    Prom[Prometheus] -- scrapes /metrics --> App[Your application]
    Prom -- scrapes /metrics --> Node[node_exporter]
    Prom -- firing alerts --> AM[Alertmanager]
    AM -- notifications --> People[Chat, email, pager]
    Grafana -- PromQL queries --> Prom
```

- Your **application** and the **exporters** publish their current numbers on an HTTP page, usually `/metrics`.
- **Prometheus** scrapes those pages, stores the samples, answers queries and evaluates alerting rules.
- **Alertmanager** receives the alerts, groups them and decides who is told, and how.
- **Grafana** asks Prometheus questions in its query language, PromQL, and draws the answers.

> [!NOTE]
> The course uses Prometheus 3.17, node_exporter 1.13, Alertmanager 0.35, Grafana 13.4 and prom-client 15.1. The ideas have been stable for years, so newer versions should work the same way.

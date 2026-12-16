---
title: Web developer roadmap
description: A route from your first HTML page to a deployed full-stack application, with what to skip for now.
author: Emperia Dot Dev
level: Beginner
duration: 6 to 12 months
license: CC BY 4.0
featured: true
tags: Web, HTML, CSS, JavaScript, Career
---

# Web developer roadmap

There is more to learn than anyone can, and most lists make that worse by including everything. This one is short on purpose. Follow it from top to bottom, and build something at every stage.

```mermaid
flowchart TD
    A[1. Pages: HTML and CSS] --> B[2. Behaviour: JavaScript]
    B --> C[3. Tools: Git and the terminal]
    C --> D[4. Interfaces: one framework]
    C --> E[5. Servers: one backend language]
    D --> F[6. Data: SQL]
    E --> F
    F --> G[7. Shipping: deployment and monitoring]
```

## 1. Pages

Learn semantic HTML first, then CSS layout. Nothing later will be wasted on you if this is solid.

- [ ] Headings, lists, links, images, tables and forms
- [ ] The box model, flexbox and grid
- [ ] Responsive design without a framework
- [ ] Keyboard navigation and labels: accessibility is easier to learn now than to add later

**Build:** a page about a subject you care about, readable on a phone.

## 2. Behaviour

- [ ] Variables, functions, arrays and objects
- [ ] Events and the DOM
- [ ] `fetch`, promises and `async`/`await`
- [ ] Reading an error message and using the debugger

**Build:** a small tool that uses a public API, such as a weather page.

## 3. Tools

- [ ] Git: commit, branch, merge, and undoing a mistake
- [ ] GitHub: pull requests and reviews
- [ ] The terminal: moving around, running programs, [file permissions](../../DevOps/Linux-Permissions/cheatsheet.md)

**Build:** nothing new. Put the first two projects on GitHub. Then [contribute something here](/contribute), which uses exactly these skills.

## 4. Interfaces

Choose **one** of React, Vue or Svelte, and stay with it. The ideas carry over: components, state, and keeping the screen in step with your data.

> [!TIP]
> Can you explain what the framework does for you? If not, spend another two weeks with plain JavaScript. It will pay off.

## 5. Servers

Choose **one** language. JavaScript means one language less to learn. Python, Go, PHP, Java and C# are all good choices with plenty of jobs.

- [ ] HTTP methods, headers and [status codes](../../Networking/HTTP-Status-Codes/quiz.md)
- [ ] A JSON API that creates, reads, updates and deletes
- [ ] Sessions and password hashing
- [ ] Validating everything that comes from outside

**Build:** the [link shortener project](../Build-a-Link-Shortener/project.md).

## 6. Data

- [ ] Tables, keys and relations
- [ ] `SELECT`, `JOIN`, `GROUP BY`
- [ ] Indexes, and how to see whether one is used
- [ ] Transactions

Start with PostgreSQL or SQLite. Reach for something else when you can name the problem it solves.

## 7. Shipping

- [ ] Environment variables and secrets
- [ ] [Containers](../../DevOps/Docker/course.md)
- [ ] Tests that run on every pull request
- [ ] Logs, and an alert when the site is down

**Build:** deploy your project, give the address to five people and watch them use it.

## What to skip for now

Microservices, Kubernetes, GraphQL and state management libraries solve problems you do not have yet. You will recognise the moment when you do.

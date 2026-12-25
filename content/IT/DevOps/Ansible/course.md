---
title: Ansible Fundamentals
description: Describe how your servers should be set up in plain text files, and let Ansible bring every machine to that state over SSH.
author:
  name: Emperia Dot Dev
  url: https://emperia.dev
level: Beginner
duration: 4 hours
license: CC BY 4.0
tags:
  - Ansible
  - Configuration management
  - Automation
  - DevOps
objectives:
  - Explain what configuration management is, and why Ansible needs only SSH and Python on a server
  - Run ad-hoc commands and write playbooks that can safely run again and again
  - Adapt one playbook to many machines with variables, facts, templates, conditionals and loops
  - Organise a project into roles, use collections, and encrypt its secrets with Ansible Vault
prerequisites:
  - Basic use of a terminal and of SSH
  - Docker and Docker Compose, to run the practice machines
---

# Ansible Fundamentals

Setting up one server by hand is a list of small steps: install a package, edit a file, create a user, start a service. Setting up ten servers in exactly the same way, and doing it again a year later when nobody remembers the steps, is where things go wrong.

Ansible replaces those steps with files that describe the result you want. It connects to each machine over SSH, compares what is there with what you described, and changes only what is different. The files go in Git, next to your code, and they stay true because they are what sets the servers up.

## How this course works

Read the lessons in order the first time. You will manage three small practice machines that run in Docker on your own computer, so you can break things without consequences. If Docker is new to you, take [Docker Fundamentals](../Docker/course.md) first.

| Part | You will |
| --- | --- |
| [Introduction](modules/01-introduction.md) | Start the practice machines and run your first commands on all of them at once |
| [Playbooks](modules/02-playbooks.md) | Set up a web server with a playbook that can run any number of times |
| [Variables and templates](modules/03-variables-and-templates.md) | Make one playbook fit many machines |
| [Roles and collections](modules/04-roles-and-collections.md) | Split a project into reusable parts, and install modules written by others |
| [Secrets and project layout](modules/05-secrets-and-layout.md) | Encrypt passwords with Ansible Vault, and organise a real project |

The practice machines are described in one file, [compose.yaml](compose.yaml). The first lesson shows how to start them.

## The big picture

You work on the **control node**, the machine where Ansible is installed. It reads two kinds of files: an **inventory**, which lists the machines to manage, and **playbooks**, which say what those machines should look like. Then it connects to each **managed node** over SSH and does the work there.

```mermaid
flowchart LR
    subgraph control["Control node"]
        inventory["Inventory: which machines"]
        playbook["Playbooks: what they should look like"]
    end
    control -- SSH --> web1
    control -- SSH --> web2
    control -- SSH --> db1
```

Nothing has to be installed on the managed nodes in advance, apart from an SSH server and Python, which most Linux servers already have.

> [!NOTE]
> Every command in this course was tested with ansible-core 2.22. With another version, the output can look slightly different.

---
title: Introduction to Ansible
description: What configuration management is, how Ansible works without an agent, and your first commands on three practice machines.
---

# Introduction to Ansible

A shell script is the first thing most people write to set up servers. It works the first time. Run it again and it adds the same line to a file twice, fails because a user already exists, or restarts a service for nothing.

**Configuration management** tools work differently. You describe the result, for example "nginx is installed and running". The tool checks each machine and acts only where the machine does not match. That makes it safe to run as often as you like, on as many machines as you like.

## How Ansible works

Ansible runs on one machine, the **control node**, and looks after **managed nodes**. For every step, it connects to a node with SSH, copies a small Python program called a **module** to it, runs it, and deletes it again. No part of Ansible keeps running on the nodes: there is no agent to install, update or monitor, which is why Ansible is called *agentless*. Any machine that you can reach over SSH, and that has Python 3, can be managed straight away.

## Installing Ansible

The control node must run Linux or macOS; on Windows, use WSL. Ansible is a Python package, and [pipx](https://pipx.pypa.io/stable/) installs it in a place of its own:

```bash
pipx install --include-deps ansible   # the engine and a large set of collections
pipx install ansible-core             # the engine and its built-in modules only
```

You do not need either for this course: the practice lab has a control node with ansible-core installed.

## Your practice machines

Create a folder called `ansible-lab`, download [compose.yaml](../compose.yaml) into it, and start the lab from that folder:

```bash
docker compose up --detach --build
```

The first start takes a minute or two while Docker builds the images. You then have four containers:

| Container | What it is |
| --- | --- |
| `control` | The control node, with ansible-core 2.22 |
| `web1`, `web2` | Managed nodes that will become web servers, on ports 8080 and 8081 |
| `db1` | A third managed node |

The managed nodes run Debian 13 with an SSH server, Python and a user called `ansible` that may use `sudo`, like a fresh cloud server. When the control node starts, it creates an SSH key and gives the public key to the others. Ansible really logs in over SSH, as it would on real servers, and all you need on your own computer is Docker.

Open a shell on the control node. Your `ansible-lab` folder is its current folder, `/ansible`, so you can edit files with your usual editor and run Ansible in this shell:

```bash
docker compose exec control bash
```

## An inventory

The list of machines to manage is the **inventory**. Create two files in `ansible-lab`:

```ini title="inventory.ini"
[web]
web1
web2

[db]
db1
```

```ini title="ansible.cfg"
[defaults]
inventory = inventory.ini
remote_user = ansible
interpreter_python = /usr/bin/python3
```

The names in brackets are **groups**, and every host also belongs to the group `all`. `ansible.cfg` saves you from typing the same options every time: where the inventory is, which user to log in as, and where Python is on the nodes. Without the last line, Ansible finds Python by itself, but warns that it had to guess.

## Ad-hoc commands

Check that Ansible can reach every machine:

```console
$ ansible all --module-name ansible.builtin.ping
web1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
...
```

`all` is the **pattern**: the hosts or groups to work on. `--module-name` (`-m`) chooses the module. This is not the network ping: it logs in, runs Python and answers `pong`, which proves that the whole chain works. The full name says that `ping` belongs to `ansible.builtin`, the modules that come with Ansible. The short name works too, but full names are never ambiguous.

Without a module, Ansible runs the command you pass with `--args` (`-a`):

```console
$ ansible all --args "hostname"
web1 | CHANGED | rc=0 >>
web1
...
```

Now install a small package on the web servers:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"
```

It fails with `Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)`, because the `ansible` user is not root. Add `--become` (`-b`) to run the module through `sudo`, and each host reports `CHANGED`:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true" --become
```

Run the same command again. This time each host answers `SUCCESS` with `"changed": false`: the module saw that `tree` was already installed and did nothing. Getting the same result however many times you run something is called **idempotence**, and it is what makes Ansible safe to rerun.

> [!NOTE]
> Log in as an ordinary user and become root only for the steps that need it. This is the principle of least privilege: a step that runs without `--become` cannot damage the system by mistake.

## Try it yourself

1. Run `uptime` on `db1` only, then on every host except `db1`. The pattern for the second is `'all:!db1'`, in single quotes so that the shell leaves the `!` alone.
2. Remove `tree` from the web servers with `state=absent`. Run the command twice. What does Ansible report each time, and why?
3. Put a `#` in front of `remote_user` in `ansible.cfg` and ping `db1` again. Which user does Ansible log in as now, and why does it fail?

Next: [playbooks](02-playbooks.md).

---
title: Roles and collections
description: Split a project into reusable roles, and install modules written by others from Ansible Galaxy.
---

# Roles and collections

Your project already has two playbooks, a template, a configuration file and variables. As it grows, long playbooks become hard to read, and you cannot reuse their parts in another project. **Roles** solve both problems.

## What a role is

A role is a folder with a fixed layout. Because Ansible knows where everything is in it, tasks can refer to the role's files by name alone. `ansible-galaxy` creates the layout for you:

```console
$ ansible-galaxy role init roles/webserver
- Role roles/webserver was created successfully
$ ansible-galaxy role init roles/common
- Role roles/common was created successfully
```

Each role gets several folders. These are the ones you will use:

```text
roles/webserver/
├── defaults/main.yml      default values of the role's variables
├── files/                 files to copy as they are
├── handlers/main.yml      the role's handlers
├── tasks/main.yml         the role's tasks
└── templates/             Jinja2 templates
```

The others (`meta`, `tests`, `vars` and a `README.md`) can stay as they are.

## Move the web server into a role

1. Move `files/site.conf` to `roles/webserver/files/`, and `templates/index.html.j2` to `roles/webserver/templates/`.
2. Put the tasks of `webservers.yml` in `roles/webserver/tasks/main.yml`, and its handler in `roles/webserver/handlers/main.yml`. Both files are plain lists that start at the left margin, without `tasks:` or `handlers:` in front.
3. In the tasks, shorten the paths: `src: site.conf` and `src: index.html.j2`. A role finds them in its own folders.
4. Give the role's variable a default, so that the role works even where nobody sets it:

```yaml title="roles/webserver/defaults/main.yml"
greeting: Hello
```

Defaults have the lowest precedence of all variables. Your `group_vars` and `host_vars` still win.

Do the same for the team accounts: the task of `users.yml` goes to `roles/common/tasks/main.yml`, with `team: []` in `roles/common/defaults/main.yml`. Then replace both playbooks with one that says which roles each group gets:

```yaml title="site.yml"
- name: Apply the basics to every server
  hosts: all
  become: true
  roles:
    - common

- name: Set up the web servers
  hosts: web
  become: true
  roles:
    - webserver
```

Delete `webservers.yml` and `users.yml`, and run `ansible-playbook site.yml`. The tasks now show the role they come from, as in `TASK [webserver : Configure the site]`, and the recap says `changed=0`. The servers were already in the state you described, and moving the description into roles did not change it. That is a good way to check a reorganisation.

## Collections

ansible-core comes with the modules of `ansible.builtin`: files, packages, services, users and the like. Modules for everything else, from cloud providers and databases to network devices, are published in **collections** on [Ansible Galaxy](https://galaxy.ansible.com/). `community.general` is one of the largest.

List the collections a project needs in a file, with their versions, so that everyone installs the same ones:

```yaml title="requirements.yml"
collections:
  - name: community.general
    version: 14.1.0
```

```console
$ ansible-galaxy collection install -r requirements.yml
...
community.general:14.1.0 was installed successfully
```

`-r` is short for `--requirements-file`. The collections go to `~/.ansible/collections` on the control node. If you recreate the control container, run the command again: that is exactly what `requirements.yml` is for.

Each module has its documentation on the control node too. `ansible-doc community.general.timezone` describes the module that sets a server's time zone. Add a task that uses it at the end of the `common` role, so that the logs of all your servers use the same clock:

```yaml title="roles/common/tasks/main.yml"
- name: Use the same time zone on every server
  community.general.timezone:
    name: "{{ server_timezone }}"
```

Add `server_timezone: Etc/UTC` to `roles/common/defaults/main.yml`, and run `site.yml` again. Without the collection, Ansible would stop with `couldn't resolve module/action 'community.general.timezone'`.

> [!TIP]
> Galaxy also hosts roles written by others. Before you use one, read its tasks: it runs with the same privileges as your own code.

## Try it yourself

1. Run `ansible-galaxy collection list`. Which collection did Ansible install without being asked, and why?
2. Set `server_timezone` to your own time zone in `group_vars/all.yml`, for example `Europe/Paris`, run `site.yml`, and check with `ansible all -a date`.
3. Run `ansible-doc --list community.general | wc -l`. How many modules does that one collection contain?

Next: [secrets and project layout](05-secrets-and-layout.md).

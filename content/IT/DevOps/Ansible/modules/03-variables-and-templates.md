---
title: Variables, facts and templates
description: Make one playbook fit many machines with variables, facts, Jinja2 templates, conditionals and loops.
---

# Variables, facts and templates

Your two web servers now show the same page. Real servers are rarely identical: they have different names, sizes, roles and sometimes distributions. Instead of one playbook per server, you write one playbook and let it adapt.

## Variables

Variables are easiest to keep next to the inventory, in two folders that Ansible reads by itself: `group_vars/<group>.yml` for a group, and `host_vars/<host>.yml` for a single host.

```yaml title="group_vars/web.yml"
greeting: Hello from Ansible
```

```yaml title="host_vars/web2.yml"
greeting: Bonjour from Ansible
```

The `debug` module shows the value that each host ends up with:

```console
$ ansible web -m ansible.builtin.debug -a "var=greeting"
web1 | SUCCESS => {
    "greeting": "Hello from Ansible"
}
web2 | SUCCESS => {
    "greeting": "Bonjour from Ansible"
}
```

The more specific value wins: a host variable beats a group variable, and any group beats `all`. Values given on the command line with `--extra-vars` (`-e`) beat everything.

## Facts

Remember *Gathering Facts* at the start of every play? Ansible asks each host about itself: its operating system, addresses, memory, disks and much more. You can look at those **facts** yourself:

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

Among other things, this prints `"ansible_distribution": "Debian"` and `"ansible_distribution_version": "13.8"`. In a playbook, you read them from `ansible_facts`, without the `ansible_` prefix: `ansible_facts['distribution']`. Ansible also sets a few variables of its own, such as `inventory_hostname`, the name of the host in the inventory.

## Templates

A **template** is a file with placeholders, written in the Jinja2 language. `{{ ... }}` inserts a value:

```jinja title="templates/index.html.j2"
<h1>{{ greeting }}</h1>
<p>{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}.</p>
```

In `webservers.yml`, publish the page with the `template` module instead of `copy`. It fills in the placeholders for each host before it writes the file:

```yaml title="webservers.yml" {2,3}
    - name: Publish the home page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: /var/www/html/index.html
        mode: "0644"
```

Run the playbook with `--diff`, then reload both pages. Each server now describes itself, and `web2` greets you in French. You can delete `files/index.html`.

## Conditionals

`when` runs a task only if a condition is true. It is the usual way to support several distributions, because they install software with different tools. Replace the *Install nginx* task with these two:

```yaml title="webservers.yml"
    - name: Install nginx on Debian and Ubuntu
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
      when: ansible_facts['os_family'] == "Debian"

    - name: Install nginx on Fedora and Red Hat
      ansible.builtin.dnf:
        name: nginx
        state: present
      when: ansible_facts['os_family'] == "RedHat"
```

The condition is a Jinja2 expression, written without the braces. All the practice machines run Debian, so the second task reports `skipping: [web1]`. The module `ansible.builtin.package` picks the right package manager by itself, but package names often differ as well, such as `apache2` on Debian and `httpd` on Red Hat, so conditions are still needed.

## Loops

`loop` repeats a task for each item of a list, and `item` is the current one. Put the team in a variable for all hosts, and let a new playbook create an account for each person, on every machine:

```yaml title="group_vars/all.yml"
team:
  - amira
  - lucas
```

```yaml title="users.yml"
- name: Create the team's accounts
  hosts: all
  become: true

  tasks:
    - name: Create an account for each person
      ansible.builtin.user:
        name: "{{ item }}"
        shell: /bin/bash
      loop: "{{ team }}"
```

Run `ansible-playbook users.yml`. Each account appears on its own line of the output, such as `changed: [db1] => (item=amira)`.

> [!WARNING]
> In YAML, a value that starts with `{{` must be in quotes. Without them, YAML reads the braces as the start of a dictionary, and Ansible stops with `YAML parsing failed`.

## Try it yourself

1. Add `host_vars/web1.yml` with a greeting of your own, and run `webservers.yml`. Which hosts report `changed`?
2. Add a third person to `team` and run `users.yml` twice. How many accounts are created each time?
3. Run `webservers.yml` with `--extra-vars "greeting=Hi"`. Which pages change, and why? Run it again without the option to restore them.

Next: [roles and collections](04-roles-and-collections.md).

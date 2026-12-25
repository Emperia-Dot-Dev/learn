---
title: Final quiz
description: Variables, templates, roles, collections and Vault. Finish the lessons first.
type: quiz
order: 2
---

## Which value wins

The role `webserver` sets `greeting: Hello` in `defaults/main.yml`. `group_vars/web.yml` sets `greeting: Hello from Ansible`, and `host_vars/web2.yml` sets `greeting: Bonjour from Ansible`. Which greeting does `web2` show?

- [ ] `Hello`, because the role is closest to the template
- [ ] `Hello from Ansible`, because `web2` is in the group `web`
- [x] `Bonjour from Ansible`

Explanation: The more specific value wins. A host variable beats a group variable, and role defaults have the lowest precedence of all, which is what makes them good defaults. Values given closer to the task, such as `--extra-vars` on the command line, would beat the host variable.

## Quotes

Which task is valid YAML?

- [ ] Without quotes

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: {{ item }}
    loop: "{{ team }}"
  ```

- [x] With quotes

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: "{{ item }}"
    loop: "{{ team }}"
  ```

Explanation: In YAML, a value that starts with `{` is a dictionary. A value that starts with `{{` must be quoted so that YAML passes it to Ansible as text, and Jinja2 can fill it in.

## One playbook, two distributions

A playbook must install `apache2` on Debian and `httpd` on Red Hat. How does it tell the machines apart?

- [x] With `when: ansible_facts['os_family'] == "Debian"` on one task, and `"RedHat"` on the other
- [ ] It does not need to: `ansible.builtin.package` translates package names between distributions
- [ ] You must list the Debian and Red Hat machines in separate playbooks

Explanation: Facts are gathered from each host at the start of the play, so a condition on `os_family` adapts to whatever machine the task runs on. `ansible.builtin.package` chooses the right package manager, but it installs the name you give it, and names often differ between distributions.

## Roles

Which of these are true?

- [x] Role defaults are easy to override from `group_vars` or `host_vars`
- [x] A task in a role finds `src: index.html.j2` in the role's `templates` folder
- [ ] A role must be published on Ansible Galaxy before a playbook can use it
- [ ] `tasks/main.yml` in a role starts with `tasks:`, as in a playbook

Explanation: A role is just a folder with a fixed layout, and it can live in your project's `roles` folder. Its `tasks/main.yml` is a plain list of tasks. Ansible knows where the files, templates and defaults of a role are, so you do not write those paths.

## A missing module

A playbook stops with `couldn't resolve module/action 'community.general.timezone'`. What is the most likely fix?

- [x] Install the collection on the control node, with `ansible-galaxy collection install -r requirements.yml`
- [ ] Install `community.general` on every managed node
- [ ] Use `ansible.builtin.command: timedatectl set-timezone Etc/UTC` instead

Explanation: Collections are installed on the control node, which copies the modules to the managed nodes when it runs them. Replacing a module with a command works around the error, but gives up idempotence, and `timedatectl` is not available on every system.

## Secrets

Which of these are good practices with Ansible Vault?

- [x] Committing `group_vars/web/vault.yml` to Git once it is encrypted
- [x] Referring to each secret through a plain variable in `vars.yml`, such as `admin_password: "{{ vault_admin_password }}"`
- [ ] Committing the vault password file next to the vault, so that CI can read it
- [ ] Relying on `ansible-vault rekey` alone when someone leaves the team

Explanation: An encrypted vault file is safe to commit; the vault password is what must stay out of Git. A new vault password stops a former member from opening future versions, but they may have seen the secrets themselves, so those secrets need to change too.

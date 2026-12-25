---
title: Secrets and project layout
description: Keep passwords encrypted with Ansible Vault, and organise a project that a team can work on.
---

# Secrets and project layout

Sooner or later, a playbook needs a password. If you write it in `group_vars`, it ends up in Git, where everyone with access to the repository can read it, in every copy and in the history, for good. **Ansible Vault** lets you commit secrets in encrypted form instead.

## A page for admins only

nginx can report its activity on a status page. Only admins should see it, so protect it with a password. Add a `location` to the site configuration:

```nginx title="roles/webserver/files/site.conf" {7-11}
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";

    location = /status {
        stub_status;
        auth_basic "Admins only";
        auth_basic_user_file /etc/nginx/htpasswd;
    }
}
```

The module `community.general.htpasswd` writes the password file. It needs the Python library passlib on the managed node, so install it along with nginx: in the role's first task, make `name` a list, `name: [nginx, python3-passlib]`. Then add a task before *Configure the site*:

```yaml title="roles/webserver/tasks/main.yml"
- name: Give the admin a password
  community.general.htpasswd:
    path: /etc/nginx/htpasswd
    name: admin
    password: "{{ admin_password }}"
    hash_scheme: sha512_crypt
    owner: root
    group: www-data
    mode: "0640"
```

The file stores only a hash of the password. nginx reads it as the user `www-data`, so that group may read it, and nobody else may.

## Encrypt the password

Turn `group_vars/web.yml` into a folder: move it to `group_vars/web/vars.yml`. Ansible reads every file in the folder. Then create an encrypted file next to it:

```console
$ ansible-vault create group_vars/web/vault.yml
New Vault password:
Confirm New Vault password:
```

Choose a vault password and remember it. An editor opens: write one line, `vault_admin_password:` followed by a long password of your own, then save with `Ctrl+O`, `Enter` and leave with `Ctrl+X`. Open the file in your usual editor, and all you see is this:

```text title="group_vars/web/vault.yml"
$ANSIBLE_VAULT;1.1;AES256
33353261353062623236633038323764663434623562656665356164326336356534313331636261
...
```

Finally, give the secret a plain name in `group_vars/web/vars.yml`:

```yaml title="group_vars/web/vars.yml" {2}
greeting: Hello from Ansible
admin_password: "{{ vault_admin_password }}"
```

This habit pays off later: you can search for `admin_password` and find where it is defined, even though the vault file itself is unreadable. `ansible-vault view` shows an encrypted file, `ansible-vault edit` changes it, and `ansible-vault encrypt` encrypts a file that already exists.

## Run with the vault password

```console
$ ansible-playbook site.yml
...
[ERROR]: Attempting to decrypt but no vault secrets found.
$ ansible-playbook site.yml --ask-vault-pass
Vault password:
```

From now on, every command that involves the web servers needs the vault password, ad-hoc commands included, because Ansible loads their variables.

Now try the page from your own terminal. `curl http://localhost:8080/status` gets nginx's *401 Authorization Required* page, and `curl --user admin http://localhost:8080/status` asks for the password, then shows nginx's counters. The password does not appear in Ansible's output, because the module marks it as secret. In your own tasks, `no_log: true` hides a task's arguments and results.

> [!CAUTION]
> To run playbooks without typing, for example in CI, `--vault-password-file` reads the vault password from a file. Keep that file out of Git, and store it in your CI's secret settings.

## A tidy project

Here is the project you built, and the layout most Ansible projects follow:

```text
ansible-lab/
├── ansible.cfg
├── inventory.ini
├── requirements.yml        collections, with their versions
├── site.yml                which roles each group gets
├── group_vars/
│   ├── all.yml
│   └── web/
│       ├── vars.yml
│       └── vault.yml       encrypted
├── host_vars/
│   └── web2.yml
├── roles/
│   ├── common/
│   └── webserver/
└── compose.yaml            the practice machines, not part of Ansible
```

Playbooks say *which* roles go where, roles say *how*, and variables say *what is different*. When you manage several environments, give each its own inventory folder, such as `inventories/staging/` and `inventories/production/`, with its own `group_vars`.

## Try it yourself

1. Change the admin password with `ansible-vault edit` and run `site.yml`. Which task reports `changed`? Does the new password work, although nginx did not reload?
2. Run `ansible-playbook site.yml --ask-vault-pass -v` for more detail. Can you find the password anywhere in the output?
3. Change the vault password with `ansible-vault rekey group_vars/web/vault.yml`. When someone leaves the team, why is that not enough on its own?

When you are ready, take the [final quiz](../quizzes/final-quiz.md). Once you have finished with the lab, leave the control node with `exit` and run `docker compose down --volumes` to remove it.

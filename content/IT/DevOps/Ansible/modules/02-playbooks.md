---
title: Playbooks
description: Describe a web server in a playbook, run it as often as you like, and preview changes before you make them.
---

# Playbooks

Ad-hoc commands are good for one quick action. To set up a machine, you want the steps written down, reviewed and repeatable. That is a **playbook**: a YAML file that says what a group of machines should look like.

## A first playbook

This one turns the two web servers into nginx servers with a page of your own:

```yaml title="webservers.yml"
- name: Set up the web servers
  hosts: web
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Configure the site
      ansible.builtin.copy:
        src: files/site.conf
        dest: /etc/nginx/sites-available/default
        mode: "0644"
      notify: Reload nginx

    - name: Publish the home page
      ansible.builtin.copy:
        src: files/index.html
        dest: /var/www/html/index.html
        mode: "0644"

    - name: Start nginx
      ansible.builtin.service:
        name: nginx
        state: started

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

It copies two files, which you create in a folder called `files`. The first configures the site:

```nginx title="files/site.conf"
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";
}
```

The second, `files/index.html`, is the page itself. One line is enough: `<h1>Hello from Ansible</h1>`.

A playbook is a list of **plays**. A play says which hosts it is for, and which **tasks** to run on them, in order. Each task calls one module with its arguments, and its `name` is what you read in the output. `become: true` applies `--become` to the whole play. Notice that the tasks describe states, not actions: nginx is *present*, the page has *this content*, the service is *started*.

## Run it

```console
$ ansible-playbook webservers.yml
...
PLAY RECAP *********************************************************************
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Open <http://localhost:8080> and <http://localhost:8081>: both servers show your page. The first task in the output, *Gathering Facts*, is Ansible collecting information about each host, which you will use in the next lesson.

Now run the playbook a second time. Every task reports `ok`, and the recap says `changed=0`: nothing needed doing, so nothing was done. When a playbook reports changes on its second run, something in it is not idempotent.

## Handlers

nginx must reload when its configuration changes, but not on every run. That is what **handlers** are for. The *Configure the site* task **notifies** the handler `Reload nginx`, and the handler runs only if that task reported `changed`. It runs at the end of the play, and once, however many tasks notified it.

Change the value of `X-Managed-By` in `files/site.conf` and run the playbook: the output ends with `RUNNING HANDLER [Reload nginx]`. Run it again, and the handler stays quiet.

## Commands are a last resort

`ansible.builtin.command` runs any command. It is tempting, but Ansible cannot know what a command does, so it reports `changed` every time, and the command may not be safe to repeat:

```yaml
- name: Create the backup folder
  ansible.builtin.command: mkdir /srv/backups
```

The second run fails with `mkdir: cannot create directory ‘/srv/backups’: File exists`. The module `ansible.builtin.file`, with `path: /srv/backups` and `state: directory`, describes the result instead, and does nothing if the folder is already there.

Look for a module first. When there is none, tell Ansible when to skip the command, with `creates: /srv/backups` for example, or that it never changes anything, with `changed_when: false`.

## Preview before you change

Add a line to `files/index.html`, then run the playbook with two more options. `--check` asks every module what it *would* change, without changing anything, and `--diff` shows the difference in each file:

```console
$ ansible-playbook webservers.yml --check --diff
...
TASK [Publish the home page] ***************************************************
--- before: /var/www/html/index.html
+++ after: /ansible/files/index.html
@@ -1 +1,2 @@
 <h1>Hello from Ansible</h1>
+<p>Every server gets the same page.</p>
```

Reload the page in your browser: it has not changed. Run without `--check` to apply the change.

> [!WARNING]
> In check mode nothing really happens, so a task that depends on an earlier one can fail or guess wrong: on a new server, nginx is never installed. Check mode is most useful on servers that are already set up.

## Try it yourself

1. Add a task that creates `/srv/backups` with `ansible.builtin.file`, and run the playbook twice. What does the second run report?
2. Replace it with `ansible.builtin.command: mkdir /srv/backups` and run the playbook. What happens? Then give the module two arguments instead, `cmd: mkdir /srv/backups` and `creates: /srv/backups`, and run it again.
3. In your own terminal, run `curl --head http://localhost:8080`. Which header did your configuration add?

You now know enough for the [first quiz](../quizzes/quiz.md).

Next: [variables and templates](03-variables-and-templates.md).

---
title: Check your understanding
description: Five questions on how Ansible works, ad-hoc commands and playbooks.
type: quiz
order: 1
---

## What a managed node needs

What must a Linux server have before Ansible can manage it?

- [x] An SSH server that the control node can log in to
- [x] Python 3
- [ ] An Ansible agent, running as a service
- [ ] Ansible itself, in the same version as on the control node

Explanation: Ansible is agentless. It logs in over SSH, copies each module to the node, runs it with Python and deletes it. Only the control node has Ansible installed.

## Permission denied

`ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"` fails with `Permission denied`. What is the best fix?

- [ ] Set `remote_user = root` in `ansible.cfg`
- [x] Add `--become` to the command
- [ ] Use `ansible.builtin.command` with `sudo apt-get install tree` instead

Explanation: `--become` runs the module through `sudo` while you still log in as an ordinary user, which is the principle of least privilege. Logging in as root, on servers that allow it, gives every step full power. A `command` task would also lose idempotence: Ansible could no longer tell whether `tree` was already installed.

## The second run

You run a playbook twice in a row, and nothing else touched the servers in between. The second recap says `changed=1` for every host. What is the most likely cause?

- [ ] Ansible always repeats the last task of a play
- [ ] The first run did not finish
- [x] One task is not idempotent, for example an `ansible.builtin.command` task

Explanation: A playbook that describes states should report `changed=0` the second time. Modules such as `apt`, `copy` and `file` check before they act. A `command` task reports `changed` every time, unless you add `creates:` or `changed_when:`.

## Handlers

The task *Configure the site* notifies the handler *Reload nginx*. When does nginx reload?

- [ ] Every time the playbook runs
- [ ] Right after the task, whether it changed anything or not
- [x] Once, at the end of the play, and only if the task reported `changed`

Explanation: Handlers wait for the end of the play and run once, however many tasks notified them. If the configuration file was already correct, the task reports `ok` and nginx is left alone.

## Check mode

Which of these are true for `ansible-playbook webservers.yml --check --diff`?

- [x] Nothing is changed on the servers
- [x] It shows which lines of each file would change
- [ ] It applies the changes, then shows what changed
- [ ] Its prediction is always exact, even on a server that is not set up yet

Explanation: Check mode asks every module what it would do, without doing it. Because nothing really happens, a task that depends on an earlier one, such as starting a service that was never installed, can fail or guess wrong.

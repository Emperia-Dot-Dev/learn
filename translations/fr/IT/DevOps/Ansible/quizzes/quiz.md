---
translationOf: d5f5bb1fd5c9
title: Vérifiez vos acquis
description: Cinq questions sur le fonctionnement d’Ansible, les commandes ad hoc et les playbooks.
---

## Ce dont un nœud géré a besoin

Que doit avoir un serveur Linux avant qu’Ansible puisse le gérer ?

- [x] Un serveur SSH auquel le nœud de contrôle peut se connecter
- [x] Python 3
- [ ] Un agent Ansible, qui tourne comme service
- [ ] Ansible lui-même, dans la même version que sur le nœud de contrôle

Explanation: Ansible est sans agent. Il se connecte par SSH, copie chaque module sur le nœud, l’exécute avec Python et le supprime. Seul le nœud de contrôle a Ansible installé.

## Permission refusée

`ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"` échoue avec `Permission denied`. Quelle est la meilleure solution ?

- [ ] Mettre `remote_user = root` dans `ansible.cfg`
- [x] Ajouter `--become` à la commande
- [ ] Utiliser plutôt `ansible.builtin.command` avec `sudo apt-get install tree`

Explanation: `--become` exécute le module avec `sudo` tout en vous laissant vous connecter avec un utilisateur ordinaire : c’est le principe du moindre privilège. Se connecter en root, sur les serveurs qui le permettent, donne les pleins pouvoirs à chaque étape. Une tâche `command` perdrait aussi l’idempotence : Ansible ne pourrait plus savoir si `tree` était déjà installé.

## La deuxième exécution

Vous lancez un playbook deux fois de suite, et rien d’autre n’a touché aux serveurs entre-temps. Le deuxième récapitulatif indique `changed=1` pour chaque hôte. Quelle est la cause la plus probable ?

- [ ] Ansible répète toujours la dernière tâche d’un play
- [ ] La première exécution ne s’est pas terminée
- [x] Une tâche n’est pas idempotente, par exemple une tâche `ansible.builtin.command`

Explanation: Un playbook qui décrit des états doit indiquer `changed=0` la deuxième fois. Les modules comme `apt`, `copy` et `file` vérifient avant d’agir. Une tâche `command` répond `changed` à chaque fois, sauf si vous ajoutez `creates:` ou `changed_when:`.

## Les handlers

La tâche *Configure the site* notifie le handler *Reload nginx*. Quand nginx recharge-t-il sa configuration ?

- [ ] À chaque exécution du playbook
- [ ] Juste après la tâche, qu’elle ait modifié quelque chose ou non
- [x] Une seule fois, à la fin du play, et seulement si la tâche a répondu `changed`

Explanation: Les handlers attendent la fin du play et s’exécutent une seule fois, quel que soit le nombre de tâches qui les ont notifiés. Si le fichier de configuration était déjà correct, la tâche répond `ok` et nginx n’est pas touché.

## Le mode check

Lesquelles de ces affirmations sont vraies pour `ansible-playbook webservers.yml --check --diff` ?

- [x] Rien n’est modifié sur les serveurs
- [x] La commande montre quelles lignes de chaque fichier changeraient
- [ ] La commande applique les modifications, puis montre ce qui a changé
- [ ] Sa prévision est toujours exacte, même sur un serveur qui n’est pas encore configuré

Explanation: Le mode check demande à chaque module ce qu’il ferait, sans le faire. Comme rien ne se passe vraiment, une tâche qui dépend d’une tâche précédente, comme démarrer un service qui n’a jamais été installé, peut échouer ou se tromper.

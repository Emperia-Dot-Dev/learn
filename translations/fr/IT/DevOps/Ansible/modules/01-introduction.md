---
translationOf: a7812f145301
title: Introduction à Ansible
description: Ce qu’est la gestion de configuration, comment Ansible fonctionne sans agent, et vos premières commandes sur trois machines d’entraînement.
---

# Introduction à Ansible

Un script shell est la première chose que la plupart des gens écrivent pour configurer des serveurs. Il fonctionne la première fois. Relancez-le, et il ajoute deux fois la même ligne à un fichier, échoue parce qu’un utilisateur existe déjà, ou redémarre un service pour rien.

Les outils de **gestion de configuration** fonctionnent autrement. Vous décrivez le résultat, par exemple « nginx est installé et tourne ». L’outil vérifie chaque machine et n’agit que là où elle ne correspond pas. On peut donc le lancer sans risque aussi souvent qu’on veut, sur autant de machines qu’on veut.

## Comment fonctionne Ansible

Ansible tourne sur une machine, le **nœud de contrôle**, et s’occupe des **nœuds gérés**. Pour chaque étape, il se connecte à un nœud par SSH, y copie un petit programme Python appelé **module**, l’exécute, puis le supprime. Aucune partie d’Ansible ne reste en marche sur les nœuds : il n’y a pas d’agent à installer, à mettre à jour ni à surveiller, et c’est pour cela qu’on dit qu’Ansible est *agentless*, sans agent. Toute machine que vous pouvez joindre par SSH, et qui a Python 3, peut être gérée tout de suite.

## Installer Ansible

Le nœud de contrôle doit tourner sous Linux ou macOS ; sous Windows, utilisez WSL. Ansible est un paquet Python, et [pipx](https://pipx.pypa.io/stable/) l’installe dans un emplacement qui lui est propre :

```bash
pipx install --include-deps ansible   # the engine and a large set of collections
pipx install ansible-core             # the engine and its built-in modules only
```

Vous n’avez besoin d’aucune de ces deux installations pour ce cours : le lab d’entraînement a un nœud de contrôle sur lequel ansible-core est installé.

## Vos machines d’entraînement

Créez un dossier nommé `ansible-lab`, téléchargez-y [compose.yaml](../compose.yaml), et démarrez le lab depuis ce dossier :

```bash
docker compose up --detach --build
```

Le premier démarrage prend une minute ou deux, le temps que Docker construise les images. Vous avez alors quatre conteneurs :

| Conteneur | Ce que c’est |
| --- | --- |
| `control` | Le nœud de contrôle, avec ansible-core 2.22 |
| `web1`, `web2` | Des nœuds gérés qui deviendront des serveurs web, sur les ports 8080 et 8081 |
| `db1` | Un troisième nœud géré |

Les nœuds gérés tournent sous Debian 13, avec un serveur SSH, Python et un utilisateur nommé `ansible` qui a le droit d’utiliser `sudo`, comme un serveur tout neuf dans le cloud. Quand le nœud de contrôle démarre, il crée une clé SSH et donne la clé publique aux autres. Ansible se connecte vraiment par SSH, comme il le ferait sur de vrais serveurs, et vous n’avez besoin que de Docker sur votre propre ordinateur.

Ouvrez un shell sur le nœud de contrôle. Votre dossier `ansible-lab` est son dossier courant, `/ansible` : vous pouvez donc modifier les fichiers avec votre éditeur habituel et lancer Ansible dans ce shell :

```bash
docker compose exec control bash
```

## Un inventaire

La liste des machines à gérer s’appelle l’**inventaire**. Créez deux fichiers dans `ansible-lab` :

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

Les noms entre crochets sont des **groupes**, et chaque hôte appartient aussi au groupe `all`. `ansible.cfg` vous évite de taper les mêmes options à chaque fois : où se trouve l’inventaire, avec quel utilisateur se connecter, et où se trouve Python sur les nœuds. Sans la dernière ligne, Ansible trouve Python tout seul, mais prévient qu’il a dû deviner.

## Les commandes ad hoc

Vérifiez qu’Ansible peut joindre chaque machine :

```console
$ ansible all --module-name ansible.builtin.ping
web1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
...
```

`all` est le **motif** (pattern) : les hôtes ou les groupes sur lesquels travailler. `--module-name` (`-m`) choisit le module. Ce n’est pas le ping réseau : il se connecte, exécute Python et répond `pong`, ce qui prouve que toute la chaîne fonctionne. Le nom complet indique que `ping` appartient à `ansible.builtin`, les modules livrés avec Ansible. Le nom court fonctionne aussi, mais les noms complets ne sont jamais ambigus.

Sans module, Ansible exécute la commande que vous passez avec `--args` (`-a`) :

```console
$ ansible all --args "hostname"
web1 | CHANGED | rc=0 >>
web1
...
```

Installez maintenant un petit paquet sur les serveurs web :

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"
```

La commande échoue avec `Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)`, parce que l’utilisateur `ansible` n’est pas root. Ajoutez `--become` (`-b`) pour exécuter le module avec `sudo`, et chaque hôte répond `CHANGED` :

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true" --become
```

Lancez de nouveau la même commande. Cette fois, chaque hôte répond `SUCCESS` avec `"changed": false` : le module a vu que `tree` était déjà installé et n’a rien fait. Obtenir le même résultat quel que soit le nombre de fois où l’on lance quelque chose s’appelle l’**idempotence**, et c’est ce qui permet de relancer Ansible sans risque.

> [!NOTE]
> Connectez-vous avec un utilisateur ordinaire, et ne devenez root que pour les étapes qui en ont besoin. C’est le principe du moindre privilège : une étape qui s’exécute sans `--become` ne peut pas abîmer le système par erreur.

## À vous de jouer

1. Lancez `uptime` sur `db1` seulement, puis sur tous les hôtes sauf `db1`. Le motif du second est `'all:!db1'`, entre guillemets simples pour que le shell ne touche pas au `!`.
2. Retirez `tree` des serveurs web avec `state=absent`. Lancez la commande deux fois. Que répond Ansible à chaque fois, et pourquoi ?
3. Mettez un `#` devant `remote_user` dans `ansible.cfg` et refaites un ping de `db1`. Avec quel utilisateur Ansible se connecte-t-il maintenant, et pourquoi la connexion échoue-t-elle ?

Ensuite : [les playbooks](02-playbooks.md).

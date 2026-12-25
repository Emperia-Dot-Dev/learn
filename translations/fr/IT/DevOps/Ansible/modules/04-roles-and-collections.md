---
translationOf: 1af27a5051fe
title: Rôles et collections
description: Découpez un projet en rôles réutilisables, et installez depuis Ansible Galaxy des modules écrits par d’autres.
---

# Rôles et collections

Votre projet contient déjà deux playbooks, un template, un fichier de configuration et des variables. À mesure qu’il grandit, les longs playbooks deviennent difficiles à lire, et vous ne pouvez pas réutiliser leurs parties dans un autre projet. Les **rôles** règlent ces deux problèmes.

## Ce qu’est un rôle

Un rôle est un dossier dont l’organisation est fixe. Comme Ansible sait où tout se trouve à l’intérieur, les tâches peuvent désigner les fichiers du rôle par leur seul nom. `ansible-galaxy` crée cette organisation pour vous :

```console
$ ansible-galaxy role init roles/webserver
- Role roles/webserver was created successfully
$ ansible-galaxy role init roles/common
- Role roles/common was created successfully
```

Chaque rôle reçoit plusieurs dossiers. Voici ceux que vous allez utiliser :

```text
roles/webserver/
├── defaults/main.yml      default values of the role's variables
├── files/                 files to copy as they are
├── handlers/main.yml      the role's handlers
├── tasks/main.yml         the role's tasks
└── templates/             Jinja2 templates
```

Les autres (`meta`, `tests`, `vars` et un `README.md`) peuvent rester tels quels.

## Déplacer le serveur web dans un rôle

1. Déplacez `files/site.conf` dans `roles/webserver/files/`, et `templates/index.html.j2` dans `roles/webserver/templates/`.
2. Mettez les tâches de `webservers.yml` dans `roles/webserver/tasks/main.yml`, et son handler dans `roles/webserver/handlers/main.yml`. Ces deux fichiers sont de simples listes qui commencent à la marge de gauche, sans `tasks:` ni `handlers:` devant.
3. Dans les tâches, raccourcissez les chemins : `src: site.conf` et `src: index.html.j2`. Un rôle les trouve dans ses propres dossiers.
4. Donnez une valeur par défaut à la variable du rôle, pour que le rôle fonctionne même là où personne ne la définit :

```yaml title="roles/webserver/defaults/main.yml"
greeting: Hello
```

Les valeurs par défaut ont la priorité la plus basse de toutes les variables. Vos `group_vars` et vos `host_vars` l’emportent toujours.

Faites de même pour les comptes de l’équipe : la tâche de `users.yml` va dans `roles/common/tasks/main.yml`, avec `team: []` dans `roles/common/defaults/main.yml`. Remplacez ensuite les deux playbooks par un seul, qui dit quels rôles reçoit chaque groupe :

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

Supprimez `webservers.yml` et `users.yml`, et lancez `ansible-playbook site.yml`. Les tâches affichent maintenant le rôle dont elles viennent, comme dans `TASK [webserver : Configure the site]`, et le récapitulatif indique `changed=0`. Les serveurs étaient déjà dans l’état que vous aviez décrit, et déplacer la description dans des rôles ne l’a pas changé. C’est une bonne façon de vérifier une réorganisation.

## Les collections

ansible-core est livré avec les modules de `ansible.builtin` : fichiers, paquets, services, utilisateurs et autres. Les modules pour tout le reste, des fournisseurs de cloud et des bases de données jusqu’aux équipements réseau, sont publiés dans des **collections** sur [Ansible Galaxy](https://galaxy.ansible.com/). `community.general` est l’une des plus grandes.

Listez dans un fichier les collections dont un projet a besoin, avec leurs versions, pour que tout le monde installe les mêmes :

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

`-r` est la forme courte de `--requirements-file`. Les collections vont dans `~/.ansible/collections` sur le nœud de contrôle. Si vous recréez le conteneur de contrôle, relancez la commande : c’est exactement à cela que sert `requirements.yml`.

Chaque module a aussi sa documentation sur le nœud de contrôle. `ansible-doc community.general.timezone` décrit le module qui règle le fuseau horaire d’un serveur. Ajoutez à la fin du rôle `common` une tâche qui l’utilise, pour que les logs de tous vos serveurs suivent la même horloge :

```yaml title="roles/common/tasks/main.yml"
- name: Use the same time zone on every server
  community.general.timezone:
    name: "{{ server_timezone }}"
```

Ajoutez `server_timezone: Etc/UTC` à `roles/common/defaults/main.yml`, et relancez `site.yml`. Sans la collection, Ansible s’arrêterait avec `couldn't resolve module/action 'community.general.timezone'`.

> [!TIP]
> Galaxy héberge aussi des rôles écrits par d’autres. Avant d’en utiliser un, lisez ses tâches : il s’exécute avec les mêmes privilèges que votre propre code.

## À vous de jouer

1. Lancez `ansible-galaxy collection list`. Quelle collection Ansible a-t-il installée sans qu’on le lui demande, et pourquoi ?
2. Donnez à `server_timezone` votre propre fuseau horaire dans `group_vars/all.yml`, par exemple `Europe/Paris`, lancez `site.yml`, et vérifiez avec `ansible all -a date`.
3. Lancez `ansible-doc --list community.general | wc -l`. Combien de modules cette seule collection contient-elle ?

Ensuite : [secrets et organisation d’un projet](05-secrets-and-layout.md).

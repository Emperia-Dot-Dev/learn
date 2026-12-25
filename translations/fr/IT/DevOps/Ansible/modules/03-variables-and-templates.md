---
translationOf: 3ac426dbb002
title: Variables, facts et templates
description: Adaptez un même playbook à de nombreuses machines avec des variables, des facts, des templates Jinja2, des conditions et des boucles.
---

# Variables, facts et templates

Vos deux serveurs web affichent maintenant la même page. Les vrais serveurs sont rarement identiques : ils ont des noms, des tailles, des rôles et parfois des distributions différents. Au lieu d’écrire un playbook par serveur, vous en écrivez un seul et vous le laissez s’adapter.

## Les variables

Le plus simple est de garder les variables à côté de l’inventaire, dans deux dossiers qu’Ansible lit tout seul : `group_vars/<group>.yml` pour un groupe, et `host_vars/<host>.yml` pour un seul hôte.

```yaml title="group_vars/web.yml"
greeting: Hello from Ansible
```

```yaml title="host_vars/web2.yml"
greeting: Bonjour from Ansible
```

Le module `debug` affiche la valeur que chaque hôte obtient au final :

```console
$ ansible web -m ansible.builtin.debug -a "var=greeting"
web1 | SUCCESS => {
    "greeting": "Hello from Ansible"
}
web2 | SUCCESS => {
    "greeting": "Bonjour from Ansible"
}
```

La valeur la plus précise l’emporte : une variable d’hôte l’emporte sur une variable de groupe, et n’importe quel groupe l’emporte sur `all`. Les valeurs données en ligne de commande avec `--extra-vars` (`-e`) l’emportent sur tout.

## Les facts

Vous vous souvenez de *Gathering Facts* au début de chaque play ? Ansible interroge chaque hôte sur lui-même : son système d’exploitation, ses adresses, sa mémoire, ses disques et bien plus. Vous pouvez consulter ces **facts** vous-même :

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

Entre autres choses, cette commande affiche `"ansible_distribution": "Debian"` et `"ansible_distribution_version": "13.8"`. Dans un playbook, vous les lisez dans `ansible_facts`, sans le préfixe `ansible_` : `ansible_facts['distribution']`. Ansible définit aussi quelques variables à lui, comme `inventory_hostname`, le nom de l’hôte dans l’inventaire.

## Les templates

Un **template** est un fichier avec des emplacements à remplir, écrit dans le langage Jinja2. `{{ ... }}` insère une valeur :

```jinja title="templates/index.html.j2"
<h1>{{ greeting }}</h1>
<p>{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}.</p>
```

Dans `webservers.yml`, publiez la page avec le module `template` au lieu de `copy`. Il remplit les emplacements pour chaque hôte avant d’écrire le fichier :

```yaml title="webservers.yml" {2,3}
    - name: Publish the home page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: /var/www/html/index.html
        mode: "0644"
```

Lancez le playbook avec `--diff`, puis rechargez les deux pages. Chaque serveur se présente maintenant lui-même, et `web2` vous salue en français. Vous pouvez supprimer `files/index.html`.

## Les conditions

`when` n’exécute une tâche que si une condition est vraie. C’est la façon habituelle de prendre en charge plusieurs distributions, parce qu’elles installent les logiciels avec des outils différents. Remplacez la tâche *Install nginx* par ces deux tâches :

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

La condition est une expression Jinja2, écrite sans les accolades. Toutes les machines d’entraînement tournent sous Debian, donc la seconde tâche répond `skipping: [web1]`. Le module `ansible.builtin.package` choisit tout seul le bon gestionnaire de paquets, mais les noms des paquets diffèrent souvent eux aussi, comme `apache2` sous Debian et `httpd` sous Red Hat : les conditions restent donc nécessaires.

## Les boucles

`loop` répète une tâche pour chaque élément d’une liste, et `item` est l’élément en cours. Mettez l’équipe dans une variable pour tous les hôtes, et laissez un nouveau playbook créer un compte pour chaque personne, sur chaque machine :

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

Lancez `ansible-playbook users.yml`. Chaque compte apparaît sur sa propre ligne dans la sortie, par exemple `changed: [db1] => (item=amira)`.

> [!WARNING]
> En YAML, une valeur qui commence par `{{` doit être entre guillemets. Sans eux, YAML prend les accolades pour le début d’un dictionnaire, et Ansible s’arrête avec `YAML parsing failed`.

## À vous de jouer

1. Ajoutez `host_vars/web1.yml` avec un message d’accueil de votre choix, et lancez `webservers.yml`. Quels hôtes répondent `changed` ?
2. Ajoutez une troisième personne à `team` et lancez `users.yml` deux fois. Combien de comptes sont créés à chaque fois ?
3. Lancez `webservers.yml` avec `--extra-vars "greeting=Hi"`. Quelles pages changent, et pourquoi ? Relancez-le sans l’option pour les rétablir.

Ensuite : [rôles et collections](04-roles-and-collections.md).

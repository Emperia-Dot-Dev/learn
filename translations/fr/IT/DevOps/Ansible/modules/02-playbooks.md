---
translationOf: 4a53634dfbb5
title: Les playbooks
description: Décrivez un serveur web dans un playbook, lancez-le aussi souvent que vous voulez, et prévisualisez les modifications avant de les faire.
---

# Les playbooks

Les commandes ad hoc conviennent pour une action rapide. Pour configurer une machine, vous voulez des étapes écrites, relues et reproductibles. C’est ce qu’est un **playbook** : un fichier YAML qui dit à quoi un groupe de machines doit ressembler.

## Un premier playbook

Celui-ci transforme les deux serveurs web en serveurs nginx qui affichent votre propre page :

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

Il copie deux fichiers, que vous créez dans un dossier nommé `files`. Le premier configure le site :

```nginx title="files/site.conf"
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";
}
```

Le second, `files/index.html`, est la page elle-même. Une ligne suffit : `<h1>Hello from Ansible</h1>`.

Un playbook est une liste de **plays**. Un play indique à quels hôtes il s’adresse, et quelles **tâches** il doit exécuter sur eux, dans l’ordre. Chaque tâche appelle un module avec ses arguments, et son `name` est ce que vous lisez dans la sortie. `become: true` applique `--become` à tout le play. Remarquez que les tâches décrivent des états, pas des actions : nginx est *présent*, la page a *ce contenu*, le service est *démarré*.

## Le lancer

```console
$ ansible-playbook webservers.yml
...
PLAY RECAP *********************************************************************
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Ouvrez <http://localhost:8080> et <http://localhost:8081> : les deux serveurs affichent votre page. La première tâche de la sortie, *Gathering Facts*, c’est Ansible qui recueille des informations sur chaque hôte ; vous vous en servirez dans la leçon suivante.

Lancez maintenant le playbook une deuxième fois. Chaque tâche répond `ok`, et le récapitulatif indique `changed=0` : il n’y avait rien à faire, donc rien n’a été fait. Quand un playbook signale des modifications à sa deuxième exécution, quelque chose en lui n’est pas idempotent.

## Les handlers

nginx doit recharger sa configuration quand elle change, mais pas à chaque exécution. C’est à cela que servent les **handlers**. La tâche *Configure the site* **notifie** le handler `Reload nginx`, et le handler ne s’exécute que si cette tâche a répondu `changed`. Il s’exécute à la fin du play, et une seule fois, quel que soit le nombre de tâches qui l’ont notifié.

Changez la valeur de `X-Managed-By` dans `files/site.conf` et lancez le playbook : la sortie se termine par `RUNNING HANDLER [Reload nginx]`. Relancez-le, et le handler reste silencieux.

## Les commandes en dernier recours

`ansible.builtin.command` exécute n’importe quelle commande. C’est tentant, mais Ansible ne peut pas savoir ce que fait une commande : il répond donc `changed` à chaque fois, et la commande ne peut pas forcément être répétée sans risque :

```yaml
- name: Create the backup folder
  ansible.builtin.command: mkdir /srv/backups
```

La deuxième exécution échoue avec `mkdir: cannot create directory ‘/srv/backups’: File exists`. Le module `ansible.builtin.file`, avec `path: /srv/backups` et `state: directory`, décrit plutôt le résultat, et ne fait rien si le dossier existe déjà.

Cherchez d’abord un module. Quand il n’y en a pas, indiquez à Ansible quand sauter la commande, avec `creates: /srv/backups` par exemple, ou qu’elle ne modifie jamais rien, avec `changed_when: false`.

## Prévisualiser avant de modifier

Ajoutez une ligne à `files/index.html`, puis lancez le playbook avec deux options de plus. `--check` demande à chaque module ce qu’il *modifierait*, sans rien modifier, et `--diff` montre la différence dans chaque fichier :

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

Rechargez la page dans votre navigateur : elle n’a pas changé. Lancez le playbook sans `--check` pour appliquer la modification.

> [!WARNING]
> En mode check, rien ne se passe vraiment, donc une tâche qui dépend d’une tâche précédente peut échouer ou se tromper : sur un nouveau serveur, nginx n’est jamais installé. Le mode check est surtout utile sur des serveurs déjà configurés.

## À vous de jouer

1. Ajoutez une tâche qui crée `/srv/backups` avec `ansible.builtin.file`, et lancez le playbook deux fois. Que signale la deuxième exécution ?
2. Remplacez-la par `ansible.builtin.command: mkdir /srv/backups` et lancez le playbook. Que se passe-t-il ? Donnez ensuite plutôt deux arguments au module, `cmd: mkdir /srv/backups` et `creates: /srv/backups`, et relancez-le.
3. Dans votre propre terminal, lancez `curl --head http://localhost:8080`. Quel en-tête votre configuration a-t-elle ajouté ?

Vous en savez maintenant assez pour le [premier quiz](../quizzes/quiz.md).

Ensuite : [variables et templates](03-variables-and-templates.md).

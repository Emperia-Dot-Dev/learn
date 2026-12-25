---
translationOf: 9d7396cafce6
title: Quiz final
description: Variables, templates, rôles, collections et Vault. Terminez d’abord les leçons.
---

## Quelle valeur l’emporte

Le rôle `webserver` définit `greeting: Hello` dans `defaults/main.yml`. `group_vars/web.yml` définit `greeting: Hello from Ansible`, et `host_vars/web2.yml` définit `greeting: Bonjour from Ansible`. Quel message d’accueil `web2` affiche-t-il ?

- [ ] `Hello`, parce que le rôle est le plus proche du template
- [ ] `Hello from Ansible`, parce que `web2` fait partie du groupe `web`
- [x] `Bonjour from Ansible`

Explanation: La valeur la plus précise l’emporte. Une variable d’hôte l’emporte sur une variable de groupe, et les valeurs par défaut des rôles ont la priorité la plus basse de toutes, ce qui en fait justement de bonnes valeurs par défaut. Des valeurs données plus près de la tâche, comme `--extra-vars` en ligne de commande, l’emporteraient sur la variable d’hôte.

## Les guillemets

Quelle tâche est du YAML valide ?

- [ ] Sans guillemets

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: {{ item }}
    loop: "{{ team }}"
  ```

- [x] Avec guillemets

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: "{{ item }}"
    loop: "{{ team }}"
  ```

Explanation: En YAML, une valeur qui commence par `{` est un dictionnaire. Une valeur qui commence par `{{` doit être entre guillemets pour que YAML la transmette à Ansible sous forme de texte, et que Jinja2 puisse la remplir.

## Un playbook, deux distributions

Un playbook doit installer `apache2` sous Debian et `httpd` sous Red Hat. Comment distingue-t-il les machines ?

- [x] Avec `when: ansible_facts['os_family'] == "Debian"` sur une tâche, et `"RedHat"` sur l’autre
- [ ] Il n’en a pas besoin : `ansible.builtin.package` traduit les noms de paquets d’une distribution à l’autre
- [ ] Il faut lister les machines Debian et Red Hat dans des playbooks séparés

Explanation: Les facts sont recueillis sur chaque hôte au début du play, donc une condition sur `os_family` s’adapte à la machine sur laquelle la tâche s’exécute, quelle qu’elle soit. `ansible.builtin.package` choisit le bon gestionnaire de paquets, mais il installe le nom que vous lui donnez, et les noms diffèrent souvent d’une distribution à l’autre.

## Les rôles

Lesquelles de ces affirmations sont vraies ?

- [x] Les valeurs par défaut d’un rôle se remplacent facilement depuis `group_vars` ou `host_vars`
- [x] Une tâche d’un rôle trouve `src: index.html.j2` dans le dossier `templates` du rôle
- [ ] Un rôle doit être publié sur Ansible Galaxy avant qu’un playbook puisse l’utiliser
- [ ] Le fichier `tasks/main.yml` d’un rôle commence par `tasks:`, comme dans un playbook

Explanation: Un rôle n’est qu’un dossier dont l’organisation est fixe, et il peut se trouver dans le dossier `roles` de votre projet. Son `tasks/main.yml` est une simple liste de tâches. Ansible sait où se trouvent les fichiers, les templates et les valeurs par défaut d’un rôle, donc vous n’écrivez pas ces chemins.

## Un module introuvable

Un playbook s’arrête avec `couldn't resolve module/action 'community.general.timezone'`. Quelle est la solution la plus probable ?

- [x] Installer la collection sur le nœud de contrôle, avec `ansible-galaxy collection install -r requirements.yml`
- [ ] Installer `community.general` sur chaque nœud géré
- [ ] Utiliser plutôt `ansible.builtin.command: timedatectl set-timezone Etc/UTC`

Explanation: Les collections sont installées sur le nœud de contrôle, qui copie les modules sur les nœuds gérés au moment de les exécuter. Remplacer un module par une commande contourne l’erreur, mais fait renoncer à l’idempotence, et `timedatectl` n’est pas disponible sur tous les systèmes.

## Les secrets

Lesquelles de ces pratiques sont de bonnes pratiques avec Ansible Vault ?

- [x] Faire un commit de `group_vars/web/vault.yml` dans Git une fois qu’il est chiffré
- [x] Désigner chaque secret par une variable en clair dans `vars.yml`, comme `admin_password: "{{ vault_admin_password }}"`
- [ ] Faire un commit du fichier contenant le mot de passe du vault à côté du vault, pour que la CI puisse le lire
- [ ] Se contenter de `ansible-vault rekey` quand une personne quitte l’équipe

Explanation: On peut faire sans risque un commit d’un fichier de vault chiffré ; c’est le mot de passe du vault qui doit rester hors de Git. Un nouveau mot de passe de vault empêche un ancien membre d’ouvrir les versions futures, mais cette personne a peut-être vu les secrets eux-mêmes : il faut donc aussi changer ces secrets.

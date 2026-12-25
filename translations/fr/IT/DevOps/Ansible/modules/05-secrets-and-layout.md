---
translationOf: 8a78f8626a46
title: Secrets et organisation d’un projet
description: Gardez les mots de passe chiffrés avec Ansible Vault, et organisez un projet sur lequel une équipe peut travailler.
---

# Secrets et organisation d’un projet

Tôt ou tard, un playbook a besoin d’un mot de passe. Si vous l’écrivez dans `group_vars`, il finit dans Git, où toute personne qui a accès au dépôt peut le lire, dans chaque copie et dans l’historique, pour toujours. **Ansible Vault** vous permet plutôt de faire un commit des secrets sous forme chiffrée.

## Une page réservée aux admins

nginx peut rendre compte de son activité sur une page de statut. Seuls les admins doivent la voir : protégez-la donc par un mot de passe. Ajoutez une `location` à la configuration du site :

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

Le module `community.general.htpasswd` écrit le fichier des mots de passe. Il a besoin de la bibliothèque Python passlib sur le nœud géré : installez-la donc en même temps que nginx. Dans la première tâche du rôle, faites de `name` une liste, `name: [nginx, python3-passlib]`. Ajoutez ensuite une tâche avant *Configure the site* :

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

Le fichier ne contient qu’une empreinte du mot de passe. nginx le lit en tant qu’utilisateur `www-data`, donc ce groupe a le droit de le lire, et personne d’autre.

## Chiffrer le mot de passe

Transformez `group_vars/web.yml` en dossier : déplacez-le vers `group_vars/web/vars.yml`. Ansible lit tous les fichiers du dossier. Créez ensuite un fichier chiffré à côté :

```console
$ ansible-vault create group_vars/web/vault.yml
New Vault password:
Confirm New Vault password:
```

Choisissez un mot de passe pour le vault et retenez-le. Un éditeur s’ouvre : écrivez une ligne, `vault_admin_password:` suivi d’un long mot de passe de votre choix, puis enregistrez avec `Ctrl+O` et `Enter`, et quittez avec `Ctrl+X`. Si vous ouvrez le fichier dans votre éditeur habituel, vous ne voyez que ceci :

```text title="group_vars/web/vault.yml"
$ANSIBLE_VAULT;1.1;AES256
33353261353062623236633038323764663434623562656665356164326336356534313331636261
...
```

Enfin, donnez au secret un nom en clair dans `group_vars/web/vars.yml` :

```yaml title="group_vars/web/vars.yml" {2}
greeting: Hello from Ansible
admin_password: "{{ vault_admin_password }}"
```

Cette habitude paie plus tard : vous pouvez chercher `admin_password` et trouver où il est défini, même si le fichier du vault est lui-même illisible. `ansible-vault view` affiche un fichier chiffré, `ansible-vault edit` le modifie, et `ansible-vault encrypt` chiffre un fichier qui existe déjà.

## Lancer avec le mot de passe du vault

```console
$ ansible-playbook site.yml
...
[ERROR]: Attempting to decrypt but no vault secrets found.
$ ansible-playbook site.yml --ask-vault-pass
Vault password:
```

Désormais, chaque commande qui concerne les serveurs web a besoin du mot de passe du vault, y compris les commandes ad hoc, parce qu’Ansible charge leurs variables.

Essayez maintenant la page depuis votre propre terminal. `curl http://localhost:8080/status` obtient la page *401 Authorization Required* de nginx, et `curl --user admin http://localhost:8080/status` demande le mot de passe, puis affiche les compteurs de nginx. Le mot de passe n’apparaît pas dans la sortie d’Ansible, parce que le module le marque comme secret. Dans vos propres tâches, `no_log: true` masque les arguments et les résultats d’une tâche.

> [!CAUTION]
> Pour lancer des playbooks sans rien taper, par exemple en CI, `--vault-password-file` lit le mot de passe du vault dans un fichier. Gardez ce fichier hors de Git, et stockez-le dans les réglages de secrets de votre CI.

## Un projet bien rangé

Voici le projet que vous avez construit, et l’organisation que suivent la plupart des projets Ansible :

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

Les playbooks disent *quels* rôles vont où, les rôles disent *comment*, et les variables disent *ce qui diffère*. Quand vous gérez plusieurs environnements, donnez à chacun son propre dossier d’inventaire, comme `inventories/staging/` et `inventories/production/`, avec ses propres `group_vars`.

## À vous de jouer

1. Changez le mot de passe admin avec `ansible-vault edit` et lancez `site.yml`. Quelle tâche répond `changed` ? Le nouveau mot de passe fonctionne-t-il, alors que nginx n’a pas rechargé sa configuration ?
2. Lancez `ansible-playbook site.yml --ask-vault-pass -v` pour plus de détails. Trouvez-vous le mot de passe quelque part dans la sortie ?
3. Changez le mot de passe du vault avec `ansible-vault rekey group_vars/web/vault.yml`. Quand une personne quitte l’équipe, pourquoi cela ne suffit-il pas à lui seul ?

Le moment venu, passez le [quiz final](../quizzes/final-quiz.md). Une fois que vous en avez fini avec le lab, quittez le nœud de contrôle avec `exit` et lancez `docker compose down --volumes` pour le supprimer.

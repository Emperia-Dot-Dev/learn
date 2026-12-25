---
translationOf: 8a78f8626a46
title: Secrets und Projektaufbau
description: Halte Passwörter mit Ansible Vault verschlüsselt und ordne ein Projekt so, dass ein Team daran arbeiten kann.
---

# Secrets und Projektaufbau

Früher oder später braucht ein Playbook ein Passwort. Schreibst du es in `group_vars`, landet es in Git, wo es alle mit Zugriff auf das Repository lesen können, in jeder Kopie und im Verlauf, und zwar für immer. Mit **Ansible Vault** committest du Secrets stattdessen in verschlüsselter Form.

## Eine Seite nur für Admins

nginx kann seine Aktivität auf einer Statusseite melden. Nur Admins sollen sie sehen, also schützt du sie mit einem Passwort. Füge der Konfiguration der Website eine `location` hinzu:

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

Das Modul `community.general.htpasswd` schreibt die Passwortdatei. Es braucht auf dem verwalteten Node die Python-Bibliothek passlib, installiere sie also zusammen mit nginx: Mach im ersten Task der Rolle aus `name` eine Liste, `name: [nginx, python3-passlib]`. Füge dann vor *Configure the site* einen Task hinzu:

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

Die Datei speichert nur einen Hash des Passworts. nginx liest sie als Benutzer `www-data`, deshalb darf diese Gruppe sie lesen und sonst niemand.

## Das Passwort verschlüsseln

Mach aus `group_vars/web.yml` einen Ordner: Verschiebe die Datei nach `group_vars/web/vars.yml`. Ansible liest jede Datei in diesem Ordner. Erstelle dann daneben eine verschlüsselte Datei:

```console
$ ansible-vault create group_vars/web/vault.yml
New Vault password:
Confirm New Vault password:
```

Wähle ein Vault-Passwort und merk es dir. Ein Editor öffnet sich: Schreib eine Zeile, `vault_admin_password:` gefolgt von einem langen eigenen Passwort, speichere dann mit `Ctrl+O` und `Enter` und verlass den Editor mit `Ctrl+X`. Öffnest du die Datei in deinem gewohnten Editor, siehst du nur Folgendes:

```text title="group_vars/web/vault.yml"
$ANSIBLE_VAULT;1.1;AES256
33353261353062623236633038323764663434623562656665356164326336356534313331636261
...
```

Gib dem Secret zum Schluss in `group_vars/web/vars.yml` einen einfachen Namen:

```yaml title="group_vars/web/vars.yml" {2}
greeting: Hello from Ansible
admin_password: "{{ vault_admin_password }}"
```

Diese Gewohnheit zahlt sich später aus: Du kannst nach `admin_password` suchen und findest, wo es definiert ist, obwohl die Vault-Datei selbst unlesbar ist. `ansible-vault view` zeigt eine verschlüsselte Datei an, `ansible-vault edit` ändert sie, und `ansible-vault encrypt` verschlüsselt eine Datei, die es schon gibt.

## Mit dem Vault-Passwort ausführen

```console
$ ansible-playbook site.yml
...
[ERROR]: Attempting to decrypt but no vault secrets found.
$ ansible-playbook site.yml --ask-vault-pass
Vault password:
```

Ab jetzt braucht jeder Befehl, der die Webserver betrifft, das Vault-Passwort, Ad-hoc-Befehle eingeschlossen, denn Ansible lädt ihre Variablen.

Probier die Seite jetzt in deinem eigenen Terminal aus. `curl http://localhost:8080/status` bekommt die Seite *401 Authorization Required* von nginx, und `curl --user admin http://localhost:8080/status` fragt nach dem Passwort und zeigt dann die Zähler von nginx. Das Passwort erscheint nicht in der Ausgabe von Ansible, weil das Modul es als geheim markiert. In deinen eigenen Tasks verbirgt `no_log: true` die Argumente und Ergebnisse eines Tasks.

> [!CAUTION]
> Um Playbooks auszuführen, ohne etwas einzutippen, zum Beispiel in der CI, liest `--vault-password-file` das Vault-Passwort aus einer Datei. Halte diese Datei aus Git heraus und speichere sie in den Secret-Einstellungen deiner CI.

## Ein aufgeräumtes Projekt

Hier ist das Projekt, das du gebaut hast, mit dem Aufbau, dem die meisten Ansible-Projekte folgen:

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

Playbooks sagen, *welche* Rollen wohin gehören, Rollen sagen, *wie*, und Variablen sagen, *was anders ist*. Wenn du mehrere Umgebungen verwaltest, gib jeder einen eigenen Inventory-Ordner, etwa `inventories/staging/` und `inventories/production/`, mit eigenen `group_vars`.

## Probier es selbst

1. Ändere das Admin-Passwort mit `ansible-vault edit` und führe `site.yml` aus. Welcher Task meldet `changed`? Funktioniert das neue Passwort, obwohl nginx nicht neu geladen hat?
2. Führe für mehr Details `ansible-playbook site.yml --ask-vault-pass -v` aus. Findest du das Passwort irgendwo in der Ausgabe?
3. Ändere das Vault-Passwort mit `ansible-vault rekey group_vars/web/vault.yml`. Warum reicht das allein nicht, wenn jemand das Team verlässt?

Wenn du bereit bist, mach das [Abschlussquiz](../quizzes/final-quiz.md). Wenn du mit dem Labor fertig bist, verlass den Control Node mit `exit` und führe `docker compose down --volumes` aus, um es zu entfernen.

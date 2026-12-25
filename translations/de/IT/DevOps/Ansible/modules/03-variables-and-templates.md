---
translationOf: 3ac426dbb002
title: Variablen, Facts und Templates
description: Mach ein Playbook mit Variablen, Facts, Jinja2-Templates, Bedingungen und Schleifen für viele Rechner passend.
---

# Variablen, Facts und Templates

Deine beiden Webserver zeigen jetzt dieselbe Seite. Echte Server sind selten identisch: Sie haben verschiedene Namen, Größen, Aufgaben und manchmal Distributionen. Statt eines Playbooks pro Server schreibst du ein einziges Playbook und lässt es sich anpassen.

## Variablen

Variablen bewahrst du am einfachsten neben dem Inventory auf, in zwei Ordnern, die Ansible von selbst liest: `group_vars/<group>.yml` für eine Gruppe und `host_vars/<host>.yml` für einen einzelnen Host.

```yaml title="group_vars/web.yml"
greeting: Hello from Ansible
```

```yaml title="host_vars/web2.yml"
greeting: Bonjour from Ansible
```

Das Modul `debug` zeigt den Wert, den jeder Host am Ende bekommt:

```console
$ ansible web -m ansible.builtin.debug -a "var=greeting"
web1 | SUCCESS => {
    "greeting": "Hello from Ansible"
}
web2 | SUCCESS => {
    "greeting": "Bonjour from Ansible"
}
```

Der spezifischere Wert gewinnt: Eine Host-Variable schlägt eine Gruppenvariable, und jede Gruppe schlägt `all`. Werte, die du auf der Kommandozeile mit `--extra-vars` (`-e`) übergibst, schlagen alles.

## Facts

Erinnerst du dich an *Gathering Facts* am Anfang jedes Plays? Ansible fragt jeden Host nach Informationen über sich selbst: sein Betriebssystem, seine Adressen, seinen Arbeitsspeicher, seine Festplatten und vieles mehr. Diese **Facts** kannst du dir selbst ansehen:

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

Unter anderem gibt das `"ansible_distribution": "Debian"` und `"ansible_distribution_version": "13.8"` aus. In einem Playbook liest du sie aus `ansible_facts`, ohne das Präfix `ansible_`: `ansible_facts['distribution']`. Ansible setzt außerdem ein paar eigene Variablen, etwa `inventory_hostname`, den Namen des Hosts im Inventory.

## Templates

Ein **Template** ist eine Datei mit Platzhaltern, geschrieben in der Sprache Jinja2. `{{ ... }}` fügt einen Wert ein:

```jinja title="templates/index.html.j2"
<h1>{{ greeting }}</h1>
<p>{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}.</p>
```

Veröffentliche die Seite in `webservers.yml` mit dem Modul `template` statt mit `copy`. Es füllt die Platzhalter für jeden Host aus, bevor es die Datei schreibt:

```yaml title="webservers.yml" {2,3}
    - name: Publish the home page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: /var/www/html/index.html
        mode: "0644"
```

Führe das Playbook mit `--diff` aus und lade dann beide Seiten neu. Jeder Server beschreibt sich jetzt selbst, und `web2` begrüßt dich auf Französisch. Du kannst `files/index.html` löschen.

## Bedingungen

`when` führt einen Task nur aus, wenn eine Bedingung wahr ist. So unterstützt man üblicherweise mehrere Distributionen, denn sie installieren Software mit unterschiedlichen Werkzeugen. Ersetze den Task *Install nginx* durch diese beiden:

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

Die Bedingung ist ein Jinja2-Ausdruck, ohne die geschweiften Klammern geschrieben. Auf allen Übungsrechnern läuft Debian, deshalb meldet der zweite Task `skipping: [web1]`. Das Modul `ansible.builtin.package` wählt den richtigen Paketmanager selbst, aber oft unterscheiden sich auch die Paketnamen, etwa `apache2` unter Debian und `httpd` unter Red Hat. Bedingungen bleiben also nötig.

## Schleifen

`loop` wiederholt einen Task für jedes Element einer Liste, und `item` ist das aktuelle Element. Leg das Team in eine Variable für alle Hosts und lass ein neues Playbook auf jedem Rechner ein Konto für jede Person anlegen:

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

Führe `ansible-playbook users.yml` aus. Jedes Konto erscheint in einer eigenen Zeile der Ausgabe, etwa `changed: [db1] => (item=amira)`.

> [!WARNING]
> In YAML muss ein Wert, der mit `{{` beginnt, in Anführungszeichen stehen. Ohne sie liest YAML die geschweiften Klammern als Beginn eines Dictionarys, und Ansible bricht mit `YAML parsing failed` ab.

## Probier es selbst

1. Lege `host_vars/web1.yml` mit einer eigenen Begrüßung an und führe `webservers.yml` aus. Welche Hosts melden `changed`?
2. Füge `team` eine dritte Person hinzu und führe `users.yml` zweimal aus. Wie viele Konten werden jeweils angelegt?
3. Führe `webservers.yml` mit `--extra-vars "greeting=Hi"` aus. Welche Seiten ändern sich, und warum? Führe das Playbook noch einmal ohne die Option aus, um sie wiederherzustellen.

Als Nächstes: [Rollen und Collections](04-roles-and-collections.md).

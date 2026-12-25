---
translationOf: 4a53634dfbb5
title: Playbooks
description: Beschreibe einen Webserver in einem Playbook, führe es so oft aus, wie du willst, und sieh dir Änderungen an, bevor du sie vornimmst.
---

# Playbooks

Ad-hoc-Befehle eignen sich für eine schnelle einzelne Aktion. Um einen Rechner einzurichten, willst du die Schritte aufgeschrieben, geprüft und wiederholbar haben. Genau das ist ein **Playbook**: eine YAML-Datei, die sagt, wie eine Gruppe von Rechnern aussehen soll.

## Ein erstes Playbook

Dieses hier macht aus den beiden Webservern nginx-Server mit einer eigenen Seite:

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

Es kopiert zwei Dateien, die du in einem Ordner namens `files` anlegst. Die erste konfiguriert die Website:

```nginx title="files/site.conf"
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";
}
```

Die zweite, `files/index.html`, ist die Seite selbst. Eine Zeile genügt: `<h1>Hello from Ansible</h1>`.

Ein Playbook ist eine Liste von **Plays**. Ein Play sagt, für welche Hosts es gedacht ist und welche **Tasks** es der Reihe nach auf ihnen ausführt. Jeder Task ruft ein Modul mit seinen Argumenten auf, und sein `name` ist das, was du in der Ausgabe liest. `become: true` wendet `--become` auf das ganze Play an. Achte darauf, dass die Tasks Zustände beschreiben, keine Aktionen: nginx ist *vorhanden*, die Seite hat *diesen Inhalt*, der Dienst ist *gestartet*.

## Ausführen

```console
$ ansible-playbook webservers.yml
...
PLAY RECAP *********************************************************************
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Öffne <http://localhost:8080> und <http://localhost:8081>: Beide Server zeigen deine Seite. Der erste Task in der Ausgabe, *Gathering Facts*, ist Ansible, das Informationen über jeden Host sammelt. Die brauchst du in der nächsten Lektion.

Führe das Playbook jetzt ein zweites Mal aus. Jeder Task meldet `ok`, und die Zusammenfassung sagt `changed=0`: Es gab nichts zu tun, also wurde nichts getan. Meldet ein Playbook beim zweiten Lauf Änderungen, ist etwas darin nicht idempotent.

## Handler

nginx muss neu laden, wenn sich seine Konfiguration ändert, aber nicht bei jedem Lauf. Dafür gibt es **Handler**. Der Task *Configure the site* **benachrichtigt** den Handler `Reload nginx`, und der Handler läuft nur, wenn dieser Task `changed` gemeldet hat. Er läuft am Ende des Plays, und zwar einmal, egal wie viele Tasks ihn benachrichtigt haben.

Ändere den Wert von `X-Managed-By` in `files/site.conf` und führe das Playbook aus: Die Ausgabe endet mit `RUNNING HANDLER [Reload nginx]`. Führe es noch einmal aus, und der Handler bleibt still.

## Befehle sind der letzte Ausweg

`ansible.builtin.command` führt jeden beliebigen Befehl aus. Das ist verlockend, aber Ansible kann nicht wissen, was ein Befehl tut. Deshalb meldet es jedes Mal `changed`, und der Befehl lässt sich vielleicht nicht gefahrlos wiederholen:

```yaml
- name: Create the backup folder
  ansible.builtin.command: mkdir /srv/backups
```

Der zweite Lauf schlägt mit `mkdir: cannot create directory ‘/srv/backups’: File exists` fehl. Das Modul `ansible.builtin.file` mit `path: /srv/backups` und `state: directory` beschreibt stattdessen das Ergebnis und tut nichts, wenn der Ordner schon da ist.

Such zuerst nach einem Modul. Gibt es keines, sag Ansible, wann es den Befehl überspringen soll, zum Beispiel mit `creates: /srv/backups`, oder dass er nie etwas ändert, mit `changed_when: false`.

## Vorschau vor der Änderung

Füge `files/index.html` eine Zeile hinzu und führe das Playbook dann mit zwei zusätzlichen Optionen aus. `--check` fragt jedes Modul, was es ändern *würde*, ohne etwas zu ändern, und `--diff` zeigt den Unterschied in jeder Datei:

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

Lade die Seite in deinem Browser neu: Sie hat sich nicht geändert. Führe das Playbook ohne `--check` aus, um die Änderung anzuwenden.

> [!WARNING]
> Im Check-Modus passiert nichts wirklich. Ein Task, der von einem früheren abhängt, kann also fehlschlagen oder falsch raten: Auf einem neuen Server wird nginx nie installiert. Am nützlichsten ist der Check-Modus auf Servern, die schon eingerichtet sind.

## Probier es selbst

1. Füge einen Task hinzu, der mit `ansible.builtin.file` den Ordner `/srv/backups` anlegt, und führe das Playbook zweimal aus. Was meldet der zweite Lauf?
2. Ersetze ihn durch `ansible.builtin.command: mkdir /srv/backups` und führe das Playbook aus. Was passiert? Gib dem Modul dann stattdessen zwei Argumente, `cmd: mkdir /srv/backups` und `creates: /srv/backups`, und führe es erneut aus.
3. Führe in deinem eigenen Terminal `curl --head http://localhost:8080` aus. Welchen Header hat deine Konfiguration hinzugefügt?

Jetzt weißt du genug für das [erste Quiz](../quizzes/quiz.md).

Als Nächstes: [Variablen und Templates](03-variables-and-templates.md).

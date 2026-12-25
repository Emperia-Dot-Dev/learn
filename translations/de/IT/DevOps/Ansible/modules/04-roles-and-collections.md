---
translationOf: 1af27a5051fe
title: Rollen und Collections
description: Teile ein Projekt in wiederverwendbare Rollen auf und installiere Module, die andere geschrieben haben, aus Ansible Galaxy.
---

# Rollen und Collections

Dein Projekt hat schon zwei Playbooks, ein Template, eine Konfigurationsdatei und Variablen. Wenn es wächst, werden lange Playbooks schwer lesbar, und ihre Teile lassen sich nicht in einem anderen Projekt wiederverwenden. **Rollen** lösen beide Probleme.

## Was eine Rolle ist

Eine Rolle ist ein Ordner mit festem Aufbau. Weil Ansible weiß, wo darin was liegt, können Tasks die Dateien der Rolle allein über ihren Namen ansprechen. `ansible-galaxy` legt den Aufbau für dich an:

```console
$ ansible-galaxy role init roles/webserver
- Role roles/webserver was created successfully
$ ansible-galaxy role init roles/common
- Role roles/common was created successfully
```

Jede Rolle bekommt mehrere Ordner. Diese hier wirst du verwenden:

```text
roles/webserver/
├── defaults/main.yml      default values of the role's variables
├── files/                 files to copy as they are
├── handlers/main.yml      the role's handlers
├── tasks/main.yml         the role's tasks
└── templates/             Jinja2 templates
```

Die anderen (`meta`, `tests`, `vars` und eine `README.md`) können bleiben, wie sie sind.

## Den Webserver in eine Rolle verschieben

1. Verschiebe `files/site.conf` nach `roles/webserver/files/` und `templates/index.html.j2` nach `roles/webserver/templates/`.
2. Schreib die Tasks aus `webservers.yml` in `roles/webserver/tasks/main.yml` und seinen Handler in `roles/webserver/handlers/main.yml`. Beide Dateien sind einfache Listen, die am linken Rand beginnen, ohne `tasks:` oder `handlers:` davor.
3. Kürze in den Tasks die Pfade: `src: site.conf` und `src: index.html.j2`. Eine Rolle findet die Dateien in ihren eigenen Ordnern.
4. Gib der Variablen der Rolle einen Standardwert, damit die Rolle auch dort funktioniert, wo niemand sie setzt:

```yaml title="roles/webserver/defaults/main.yml"
greeting: Hello
```

Standardwerte haben den niedrigsten Vorrang aller Variablen. Deine `group_vars` und `host_vars` gewinnen weiterhin.

Mach dasselbe für die Konten des Teams: Der Task aus `users.yml` kommt nach `roles/common/tasks/main.yml`, mit `team: []` in `roles/common/defaults/main.yml`. Ersetze dann beide Playbooks durch eines, das sagt, welche Rollen jede Gruppe bekommt:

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

Lösche `webservers.yml` und `users.yml` und führe `ansible-playbook site.yml` aus. Die Tasks zeigen jetzt die Rolle an, aus der sie stammen, etwa `TASK [webserver : Configure the site]`, und die Zusammenfassung sagt `changed=0`. Die Server waren schon in dem Zustand, den du beschrieben hast, und daran hat das Verschieben der Beschreibung in Rollen nichts geändert. So prüfst du gut, ob ein Umbau gelungen ist.

## Collections

ansible-core bringt die Module von `ansible.builtin` mit: Dateien, Pakete, Dienste, Benutzer und Ähnliches. Module für alles andere, von Cloud-Anbietern und Datenbanken bis zu Netzwerkgeräten, werden in **Collections** auf [Ansible Galaxy](https://galaxy.ansible.com/) veröffentlicht. `community.general` gehört zu den größten.

Führe die Collections, die ein Projekt braucht, mit ihren Versionen in einer Datei auf, damit alle dieselben installieren:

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

`-r` ist die Kurzform von `--requirements-file`. Die Collections landen auf dem Control Node in `~/.ansible/collections`. Wenn du den Control-Container neu erstellst, führe den Befehl erneut aus: Genau dafür ist `requirements.yml` da.

Jedes Modul hat seine Dokumentation auch auf dem Control Node. `ansible-doc community.general.timezone` beschreibt das Modul, das die Zeitzone eines Servers einstellt. Füge am Ende der Rolle `common` einen Task hinzu, der es verwendet, damit die Logs all deiner Server dieselbe Uhr verwenden:

```yaml title="roles/common/tasks/main.yml"
- name: Use the same time zone on every server
  community.general.timezone:
    name: "{{ server_timezone }}"
```

Füge `server_timezone: Etc/UTC` zu `roles/common/defaults/main.yml` hinzu und führe `site.yml` erneut aus. Ohne die Collection würde Ansible mit `couldn't resolve module/action 'community.general.timezone'` abbrechen.

> [!TIP]
> Auf Galaxy gibt es auch Rollen, die andere geschrieben haben. Bevor du eine verwendest, lies ihre Tasks: Sie läuft mit denselben Rechten wie dein eigener Code.

## Probier es selbst

1. Führe `ansible-galaxy collection list` aus. Welche Collection hat Ansible ungefragt installiert, und warum?
2. Setze `server_timezone` in `group_vars/all.yml` auf deine eigene Zeitzone, zum Beispiel `Europe/Paris`, führe `site.yml` aus und prüfe das Ergebnis mit `ansible all -a date`.
3. Führe `ansible-doc --list community.general | wc -l` aus. Wie viele Module enthält diese eine Collection?

Als Nächstes: [Secrets und Projektaufbau](05-secrets-and-layout.md).

---
translationOf: a7812f145301
title: Einführung in Ansible
description: Was Konfigurationsmanagement ist, wie Ansible ohne Agent funktioniert, und deine ersten Befehle auf drei Übungsrechnern.
---

# Einführung in Ansible

Ein Shell-Skript ist das Erste, was die meisten schreiben, um Server einzurichten. Beim ersten Mal funktioniert es. Führst du es erneut aus, fügt es dieselbe Zeile ein zweites Mal in eine Datei ein, schlägt fehl, weil ein Benutzer schon existiert, oder startet einen Dienst grundlos neu.

Werkzeuge für **Konfigurationsmanagement** arbeiten anders. Du beschreibst das Ergebnis, zum Beispiel „nginx ist installiert und läuft“. Das Werkzeug prüft jeden Rechner und greift nur dort ein, wo der Rechner nicht passt. Deshalb kannst du es gefahrlos so oft ausführen, wie du willst, und auf so vielen Rechnern, wie du willst.

## So funktioniert Ansible

Ansible läuft auf einem einzigen Rechner, dem **Control Node**, und kümmert sich um **verwaltete Nodes**. Für jeden Schritt verbindet es sich per SSH mit einem Node, kopiert ein kleines Python-Programm dorthin, ein sogenanntes **Modul**, führt es aus und löscht es wieder. Kein Teil von Ansible läuft auf den Nodes weiter: Es gibt keinen Agenten, den du installieren, aktualisieren oder überwachen musst, deshalb heißt Ansible *agentenlos*. Jeder Rechner, den du über SSH erreichst und der Python 3 hat, lässt sich sofort verwalten.

## Ansible installieren

Der Control Node muss unter Linux oder macOS laufen, unter Windows verwendest du WSL. Ansible ist ein Python-Paket, und [pipx](https://pipx.pypa.io/stable/) installiert es an einem eigenen Ort:

```bash
pipx install --include-deps ansible   # the engine and a large set of collections
pipx install ansible-core             # the engine and its built-in modules only
```

Für diesen Kurs brauchst du beides nicht: Das Übungslabor hat einen Control Node, auf dem ansible-core installiert ist.

## Deine Übungsrechner

Erstelle einen Ordner namens `ansible-lab`, lade [compose.yaml](../compose.yaml) dort hinein und starte das Labor aus diesem Ordner:

```bash
docker compose up --detach --build
```

Der erste Start dauert ein bis zwei Minuten, während Docker die Images baut. Danach hast du vier Container:

| Container | Was er ist |
| --- | --- |
| `control` | Der Control Node, mit ansible-core 2.22 |
| `web1`, `web2` | Verwaltete Nodes, die zu Webservern werden, auf den Ports 8080 und 8081 |
| `db1` | Ein dritter verwalteter Node |

Auf den verwalteten Nodes läuft Debian 13 mit einem SSH-Server, Python und einem Benutzer namens `ansible`, der `sudo` verwenden darf, wie auf einem frischen Cloud-Server. Beim Start erstellt der Control Node einen SSH-Schlüssel und gibt den öffentlichen Schlüssel an die anderen weiter. Ansible meldet sich wirklich über SSH an, so wie es das bei echten Servern tun würde, und auf deinem eigenen Computer brauchst du nur Docker.

Öffne eine Shell auf dem Control Node. Dein Ordner `ansible-lab` ist dort der aktuelle Ordner, `/ansible`, du kannst also Dateien mit deinem gewohnten Editor bearbeiten und Ansible in dieser Shell ausführen:

```bash
docker compose exec control bash
```

## Ein Inventory

Die Liste der zu verwaltenden Rechner ist das **Inventory**. Erstelle in `ansible-lab` zwei Dateien:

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

Die Namen in eckigen Klammern sind **Gruppen**, und jeder Host gehört außerdem zur Gruppe `all`. `ansible.cfg` erspart dir, jedes Mal dieselben Optionen zu tippen: wo das Inventory liegt, mit welchem Benutzer sich Ansible anmeldet und wo Python auf den Nodes liegt. Ohne die letzte Zeile findet Ansible Python selbst, warnt aber, dass es raten musste.

## Ad-hoc-Befehle

Prüfe, ob Ansible jeden Rechner erreicht:

```console
$ ansible all --module-name ansible.builtin.ping
web1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
...
```

`all` ist das **Muster** (Pattern): die Hosts oder Gruppen, auf denen gearbeitet wird. `--module-name` (`-m`) wählt das Modul. Das ist nicht der Ping aus dem Netzwerk: Es meldet sich an, führt Python aus und antwortet mit `pong`, und das beweist, dass die ganze Kette funktioniert. Der vollständige Name sagt, dass `ping` zu `ansible.builtin` gehört, den Modulen, die mit Ansible mitkommen. Der kurze Name funktioniert auch, aber vollständige Namen sind nie mehrdeutig.

Ohne Modul führt Ansible den Befehl aus, den du mit `--args` (`-a`) übergibst:

```console
$ ansible all --args "hostname"
web1 | CHANGED | rc=0 >>
web1
...
```

Installiere jetzt ein kleines Paket auf den Webservern:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"
```

Das schlägt mit `Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)` fehl, weil der Benutzer `ansible` nicht root ist. Füge `--become` (`-b`) hinzu, um das Modul über `sudo` auszuführen, und jeder Host meldet `CHANGED`:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true" --become
```

Führe denselben Befehl noch einmal aus. Diesmal antwortet jeder Host mit `SUCCESS` und `"changed": false`: Das Modul hat gesehen, dass `tree` schon installiert war, und nichts getan. Dass du dasselbe Ergebnis bekommst, egal wie oft du etwas ausführst, nennt man **Idempotenz**, und genau deshalb kannst du Ansible gefahrlos erneut ausführen.

> [!NOTE]
> Melde dich als gewöhnlicher Benutzer an und werde nur für die Schritte root, die es brauchen. Das ist das Prinzip der minimalen Rechte: Ein Schritt, der ohne `--become` läuft, kann das System nicht versehentlich beschädigen.

## Probier es selbst

1. Führe `uptime` nur auf `db1` aus und dann auf jedem Host außer `db1`. Das Muster für das zweite ist `'all:!db1'`, in einfachen Anführungszeichen, damit die Shell das `!` in Ruhe lässt.
2. Entferne `tree` mit `state=absent` von den Webservern. Führe den Befehl zweimal aus. Was meldet Ansible jedes Mal, und warum?
3. Setze in `ansible.cfg` ein `#` vor `remote_user` und pinge `db1` erneut an. Mit welchem Benutzer meldet sich Ansible jetzt an, und warum schlägt es fehl?

Als Nächstes: [Playbooks](02-playbooks.md).

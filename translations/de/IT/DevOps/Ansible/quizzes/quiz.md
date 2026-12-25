---
translationOf: d5f5bb1fd5c9
title: Prüfe dein Wissen
description: Fünf Fragen dazu, wie Ansible funktioniert, zu Ad-hoc-Befehlen und zu Playbooks.
---

## Was ein verwalteter Node braucht

Was muss ein Linux-Server haben, bevor Ansible ihn verwalten kann?

- [x] Einen SSH-Server, bei dem sich der Control Node anmelden kann
- [x] Python 3
- [ ] Einen Ansible-Agenten, der als Dienst läuft
- [ ] Ansible selbst, in derselben Version wie auf dem Control Node

Explanation: Ansible ist agentenlos. Es meldet sich über SSH an, kopiert jedes Modul auf den Node, führt es mit Python aus und löscht es. Nur auf dem Control Node ist Ansible installiert.

## Zugriff verweigert

`ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"` schlägt mit `Permission denied` fehl. Wie behebst du das am besten?

- [ ] `remote_user = root` in `ansible.cfg` setzen
- [x] Dem Befehl `--become` hinzufügen
- [ ] Stattdessen `ansible.builtin.command` mit `sudo apt-get install tree` verwenden

Explanation: `--become` führt das Modul über `sudo` aus, während du dich weiterhin als gewöhnlicher Benutzer anmeldest. Das ist das Prinzip der minimalen Rechte. Wer sich als root anmeldet, auf Servern, die das erlauben, gibt jedem Schritt die volle Macht. Ein `command`-Task würde außerdem die Idempotenz verlieren: Ansible könnte nicht mehr erkennen, ob `tree` schon installiert war.

## Der zweite Lauf

Du führst ein Playbook zweimal hintereinander aus, und dazwischen hat nichts anderes die Server angefasst. Die zweite Zusammenfassung sagt `changed=1` für jeden Host. Was ist die wahrscheinlichste Ursache?

- [ ] Ansible wiederholt immer den letzten Task eines Plays
- [ ] Der erste Lauf ist nicht fertig geworden
- [x] Ein Task ist nicht idempotent, zum Beispiel ein `ansible.builtin.command`-Task

Explanation: Ein Playbook, das Zustände beschreibt, sollte beim zweiten Mal `changed=0` melden. Module wie `apt`, `copy` und `file` prüfen, bevor sie handeln. Ein `command`-Task meldet jedes Mal `changed`, es sei denn, du fügst `creates:` oder `changed_when:` hinzu.

## Handler

Der Task *Configure the site* benachrichtigt den Handler *Reload nginx*. Wann lädt nginx neu?

- [ ] Jedes Mal, wenn das Playbook läuft
- [ ] Direkt nach dem Task, egal ob er etwas geändert hat oder nicht
- [x] Einmal, am Ende des Plays, und nur, wenn der Task `changed` gemeldet hat

Explanation: Handler warten auf das Ende des Plays und laufen einmal, egal wie viele Tasks sie benachrichtigt haben. War die Konfigurationsdatei schon richtig, meldet der Task `ok`, und nginx bleibt unberührt.

## Check-Modus

Welche dieser Aussagen stimmen für `ansible-playbook webservers.yml --check --diff`?

- [x] Auf den Servern wird nichts geändert
- [x] Es zeigt, welche Zeilen jeder Datei sich ändern würden
- [ ] Es wendet die Änderungen an und zeigt dann, was sich geändert hat
- [ ] Seine Vorhersage ist immer genau, selbst auf einem Server, der noch nicht eingerichtet ist

Explanation: Der Check-Modus fragt jedes Modul, was es tun würde, ohne es zu tun. Weil nichts wirklich passiert, kann ein Task, der von einem früheren abhängt, fehlschlagen oder falsch raten, etwa wenn er einen Dienst starten soll, der nie installiert wurde.

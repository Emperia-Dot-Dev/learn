---
translationOf: 9d7396cafce6
title: Abschlussquiz
description: Variablen, Templates, Rollen, Collections und Vault. Schließe zuerst die Lektionen ab.
---

## Welcher Wert gewinnt

Die Rolle `webserver` setzt in `defaults/main.yml` den Wert `greeting: Hello`. `group_vars/web.yml` setzt `greeting: Hello from Ansible`, und `host_vars/web2.yml` setzt `greeting: Bonjour from Ansible`. Welche Begrüßung zeigt `web2`?

- [ ] `Hello`, weil die Rolle dem Template am nächsten ist
- [ ] `Hello from Ansible`, weil `web2` in der Gruppe `web` ist
- [x] `Bonjour from Ansible`

Explanation: Der spezifischere Wert gewinnt. Eine Host-Variable schlägt eine Gruppenvariable, und die Standardwerte einer Rolle haben den niedrigsten Vorrang von allen, und genau das macht sie zu guten Standardwerten. Werte, die näher am Task angegeben werden, etwa `--extra-vars` auf der Kommandozeile, würden die Host-Variable schlagen.

## Anführungszeichen

Welcher Task ist gültiges YAML?

- [ ] Ohne Anführungszeichen

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: {{ item }}
    loop: "{{ team }}"
  ```

- [x] Mit Anführungszeichen

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: "{{ item }}"
    loop: "{{ team }}"
  ```

Explanation: In YAML ist ein Wert, der mit `{` beginnt, ein Dictionary. Ein Wert, der mit `{{` beginnt, muss in Anführungszeichen stehen, damit YAML ihn als Text an Ansible weitergibt und Jinja2 ihn ausfüllen kann.

## Ein Playbook, zwei Distributionen

Ein Playbook soll unter Debian `apache2` und unter Red Hat `httpd` installieren. Wie unterscheidet es die Rechner?

- [x] Mit `when: ansible_facts['os_family'] == "Debian"` an einem Task und `"RedHat"` am anderen
- [ ] Gar nicht: `ansible.builtin.package` übersetzt Paketnamen zwischen Distributionen
- [ ] Du musst die Debian- und die Red-Hat-Rechner in getrennten Playbooks aufführen

Explanation: Facts werden am Anfang des Plays auf jedem Host gesammelt, deshalb passt sich eine Bedingung auf `os_family` an jeden Rechner an, auf dem der Task läuft. `ansible.builtin.package` wählt den richtigen Paketmanager, installiert aber den Namen, den du ihm gibst, und die Namen unterscheiden sich oft zwischen Distributionen.

## Rollen

Welche dieser Aussagen stimmen?

- [x] Die Standardwerte einer Rolle lassen sich leicht aus `group_vars` oder `host_vars` überschreiben
- [x] Ein Task in einer Rolle findet `src: index.html.j2` im Ordner `templates` der Rolle
- [ ] Eine Rolle muss auf Ansible Galaxy veröffentlicht sein, bevor ein Playbook sie verwenden kann
- [ ] `tasks/main.yml` beginnt in einer Rolle mit `tasks:`, wie in einem Playbook

Explanation: Eine Rolle ist einfach ein Ordner mit festem Aufbau, und sie kann im Ordner `roles` deines Projekts liegen. Ihre `tasks/main.yml` ist eine einfache Liste von Tasks. Ansible weiß, wo die Dateien, Templates und Standardwerte einer Rolle liegen, deshalb schreibst du diese Pfade nicht.

## Ein fehlendes Modul

Ein Playbook bricht mit `couldn't resolve module/action 'community.general.timezone'` ab. Was hilft am wahrscheinlichsten?

- [x] Die Collection auf dem Control Node installieren, mit `ansible-galaxy collection install -r requirements.yml`
- [ ] `community.general` auf jedem verwalteten Node installieren
- [ ] Stattdessen `ansible.builtin.command: timedatectl set-timezone Etc/UTC` verwenden

Explanation: Collections werden auf dem Control Node installiert, der die Module auf die verwalteten Nodes kopiert, wenn er sie ausführt. Ein Modul durch einen Befehl zu ersetzen, umgeht den Fehler, gibt aber die Idempotenz auf, und `timedatectl` gibt es nicht auf jedem System.

## Secrets

Welche dieser Vorgehensweisen sind mit Ansible Vault empfehlenswert?

- [x] `group_vars/web/vault.yml` in Git committen, sobald die Datei verschlüsselt ist
- [x] Auf jedes Secret über eine einfache Variable in `vars.yml` verweisen, etwa `admin_password: "{{ vault_admin_password }}"`
- [ ] Die Datei mit dem Vault-Passwort neben dem Vault committen, damit die CI sie lesen kann
- [ ] Sich allein auf `ansible-vault rekey` verlassen, wenn jemand das Team verlässt

Explanation: Eine verschlüsselte Vault-Datei kannst du gefahrlos committen, das Vault-Passwort ist es, was aus Git herausbleiben muss. Ein neues Vault-Passwort hindert ehemalige Teammitglieder daran, künftige Versionen zu öffnen, aber sie könnten die Secrets selbst gesehen haben. Deshalb müssen auch diese Secrets geändert werden.

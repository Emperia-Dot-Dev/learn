---
translationOf: 2d3e60220211
title: Prüfe dein Wissen
description: Fünf Fragen zum Workflow, zu Plänen und zum State.
---

## Zweimal ausführen

Du führst `terraform apply` aus und dann noch einmal, ohne den Code zu ändern. Was passiert beim zweiten Mal?

- [ ] Terraform erstellt eine zweite Kopie jeder Ressource
- [ ] Es schlägt fehl, weil die Ressourcen schon existieren
- [x] Es meldet, dass es keine Änderungen gibt

Explanation: Terraform ist deklarativ. Es vergleicht den Code mit dem, was existiert, und handelt nur beim Unterschied, also hat ein zweiter Lauf nichts zu tun. Fehlschlagen, weil etwas schon existiert, ist das, was ein imperatives Skript tut, etwa ein Befehl `docker run`.

## Einen Plan lesen

Ein Plan enthält diese Zeilen. Was passiert mit dem Container?

```text
-/+ resource "docker_container" "web" {
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

- [ ] Er wird direkt aktualisiert, ohne Unterbrechung
- [x] Er wird gelöscht, und ein neuer wird erstellt
- [ ] Nur sein Port ändert sich, und er behält seine ID

Explanation: `-/+` bedeutet löschen und dann durch einen Ersatz neu erstellen. Das `~` in der inneren Zeile markiert nur, welcher Wert sich geändert hat, und `# forces replacement` sagt, dass sich diese Änderung nicht am laufenden Container vornehmen lässt.

## Referenzen

Der Container ist mit `image = docker_image.nginx.image_id` geschrieben. Was bewirkt diese Referenz?

- [x] Sie übergibt die ID des Images an den Container
- [x] Sie lässt Terraform das Image vor dem Container erstellen
- [ ] Nichts an der Reihenfolge, bis du `depends_on` hinzufügst

Explanation: Eine Referenz ist auch eine Abhängigkeit. Terraform leitet seine Reihenfolge aus den Referenzen ab, `depends_on` braucht es also nur für eine Verbindung, die keine Referenz zeigt.

## Was in Git gehört

Welche dieser Dateien gehören in die Versionsverwaltung?

- [x] `main.tf`
- [x] `.terraform.lock.hcl`
- [ ] `terraform.tfstate`
- [ ] Der Ordner `.terraform`

Explanation: Der Code und die Lock-Datei werden geteilt, damit alle dieselben Provider-Versionen bekommen. Der State kann Passwörter im Klartext enthalten, und eine Kopie in Git ist veraltet, sobald jemand Änderungen anwendet. `.terraform` ist nur ein Download-Cache, den `terraform init` neu erstellt.

## Änderungen von Hand

Jemand entfernt den Container mit `docker rm --force tf-web`. Was schlägt das nächste `terraform plan` vor?

- [ ] Nichts, weil der State den Container noch aufführt
- [x] Den Container neu zu erstellen
- [ ] Den Container aus dem State zu entfernen und ihn weg zu lassen

Explanation: Vor dem Planen führt Terraform einen Refresh durch: Es fragt den Provider nach jedem Objekt im State und stellt fest, dass der Container fehlt. Seine Aufgabe ist es, die echte Welt mit dem Code in Einklang zu bringen, also plant es, ihn neu zu erstellen.

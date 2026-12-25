---
translationOf: b6b30ec839d2
title: Abschlussquiz
description: Versionen, Variablen, Kopien, State im Team und gespeicherte Pläne. Schließe zuerst die Lektionen ab.
---

## Versionsvorgaben

Der Code verlangt den Docker-Provider mit `version = "~> 4.7"`. Welche Versionen kann `terraform init` wählen?

- [x] 4.7.0
- [x] 4.9.1
- [ ] 5.0.0
- [ ] 4.6.2

Explanation: `~> 4.7` akzeptiert 4.7 und jede spätere 4.x-Version. Ausgeschlossen sind 5.0, weil eine neue Hauptversion das Verhalten des Codes ändern kann, und alles, was älter als 4.7 ist.

## Sensible Variablen

Eine Variable ist mit `sensitive = true` deklariert. Welche Aussagen stimmen?

- [x] Der Plan zeigt `(sensitive value)` statt des Werts
- [x] Ein Output, der sie enthält, muss ebenfalls mit `sensitive = true` markiert sein
- [ ] Ihr Wert ist im State verschlüsselt

Explanation: `sensitive` hält den Wert nur vom Bildschirm fern. Der State speichert ihn im Klartext, und deshalb musst du den State wie ein Passwort schützen.

## count und for_each

Drei Container wurden mit `count = length(var.workers)` aus der Liste `["anna", "bo", "chen"]` erstellt, jeder nach seinem Eintrag benannt. Du entfernst `"anna"` aus der Liste. Was macht der Plan?

- [ ] Er löscht den Container von anna und lässt die anderen in Ruhe
- [x] Er ersetzt die Container bei `[0]` und `[1]` und löscht den bei `[2]`
- [ ] Nichts, weil die Anzahl der Container nicht zum Plan gehört

Explanation: Mit `count` ist eine Adresse eine Position in der Liste. Entfernst du den ersten Eintrag, rückt jeder andere Name einen Platz nach vorn, die Container an diesen Positionen bekommen also neue Namen und werden ersetzt. Mit `for_each` über benannte Einträge würde nur der entfernte gelöscht.

## Ein Passwort aus dem Code heraushalten

Welche Variable ist für ein Datenbankpasswort richtig?

- [ ] Ein Standardwert, damit niemand ihn eintippen muss

  ```terraform
  variable "db_password" {
    type    = string
    default = "hunter2"
  }
  ```

- [x] Kein Standardwert, als sensibel markiert und mit `TF_VAR_db_password` gesetzt

  ```terraform
  variable "db_password" {
    type      = string
    sensitive = true
  }
  ```

Explanation: Ein Standardwert ist Teil des Codes, und Git behält ihn im Verlauf, selbst nachdem du ihn gelöscht hast. Ohne Standardwert kommt der Wert aus der Umgebung oder aus den Secrets deiner CI und gelangt nie ins Repository.

## Remote State

Warum bewahrt ein Team seinen State in einem entfernten Backend auf, das Sperren unterstützt?

- [x] Alle arbeiten mit demselben, aktuellen State
- [x] Zwei Personen können den State nicht gleichzeitig schreiben
- [ ] Dann kann man den State gefahrlos in Git committen
- [ ] Es entfernt die Secrets aus dem State

Explanation: Ein entferntes Backend gibt allen eine einzige gemeinsame Kopie, und die Sperre lässt einen zweiten Lauf warten oder mit `Error acquiring the state lock` fehlschlagen. Der State enthält weiterhin Secrets, deshalb muss der Zugriff auf das Backend eingeschränkt sein.

## Gespeicherte Pläne

Eine Pipeline führt `terraform plan -out=tfplan` aus. Bevor der Plan angewendet wird, wendet jemand aus deinem Team eine andere Änderung an. Dann führst du `terraform apply tfplan` aus. Was passiert?

- [ ] Terraform wendet den gespeicherten Plan trotzdem an
- [ ] Terraform erstellt einen neuen Plan und wendet ihn ohne Nachfrage an
- [x] Terraform weigert sich, weil der gespeicherte Plan veraltet ist

Explanation: Ein gespeicherter Plan gilt nur für den State, aus dem er erstellt wurde. Hat sich der State seitdem geändert, bricht Terraform mit `Saved plan is stale` ab, und du erstellst und prüfst einen neuen Plan.

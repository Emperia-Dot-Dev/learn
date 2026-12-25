---
translationOf: 2cc8e7f51fa6
title: Ressourcen, Provider und State
description: Wie Terraform deinen Code mit echten Objekten verknüpft und wie du einen Plan liest, bevor du ihn bestätigst.
---

# Ressourcen, Provider und State

In der letzten Lektion wusste das zweite `apply`, dass nichts mehr zu tun war. Diese Lektion zeigt, woher Terraform das weiß und wie du liest, was es dir sagt, bevor es handelt. Arbeite in `hello-terraform` weiter und führe zuerst `terraform apply` aus, falls du alles gelöscht hast.

## Ressourcen und Referenzen

```terraform
resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id
}
```

- `docker_container` ist der **Typ** der Ressource. Sein Präfix, `docker`, nennt den Provider, der sie verwaltet.
- `web` ist ein **lokaler Name**, den es nur innerhalb von Terraform gibt. Typ und Name zusammen ergeben die **Adresse**: `docker_container.web`.
- `name` und `image` sind **Argumente**, die du festlegst. Eine Ressource hat außerdem **Attribute**, die der Provider ausfüllt, sobald das Objekt existiert, etwa die `image_id` des Images.

`docker_image.nginx.image_id` ist eine **Referenz**, und sie erzeugt eine **Abhängigkeit**: Terraform erstellt das Image vor dem Container und löscht beide in umgekehrter Reihenfolge. Ressourcen, die nicht voneinander abhängen, werden parallel erstellt. Die Reihenfolge gibst du selten selbst an: `depends_on` gibt es für die seltene Verbindung, die keine Referenz zeigt.

## Die Lock-Datei

`terraform init` hat `.terraform.lock.hcl` geschrieben. Die Datei hält die genaue Provider-Version fest, die es gewählt hat, mit Prüfsummen des Downloads. Committe diese Datei. Dann bekommen alle, die `init` ausführen, dieselbe Version, bis jemand absichtlich `terraform init -upgrade` ausführt. Der Ordner `.terraform` ist nur ein Download-Cache und bleibt aus Git heraus.

## Die State-Datei

Nach dem ersten `apply` ist eine Datei namens `terraform.tfstate` aufgetaucht. Sie ist das Gedächtnis von Terraform: eine JSON-Datei, die jede Adresse in deinem Code einem echten Objekt zuordnet.

```console
$ terraform state list
docker_container.web
docker_image.nginx
```

`terraform state show docker_container.web` gibt alles aus, was Terraform über den Container weiß, auch seine ID. Ohne diese Aufzeichnung könnte Terraform *seinen* Container nicht von anderen unterscheiden. Daraus folgen zwei Regeln:

- **Bearbeite den State nie von Hand.** Ein Fehler, und Terraform vergisst eine Ressource oder versucht, eine zu erstellen, die schon existiert. Für die seltene Reparatur gibt es die Befehle `terraform state mv` und `terraform state rm`.
- **Committe ihn nie.** Er enthält jedes Attribut im Klartext, Passwörter eingeschlossen, und eine Kopie in Git ist veraltet, sobald jemand anderes die Konfiguration anwendet. [Die letzte Lektion](05-working-in-a-team.md) zeigt, wo der State in einem Team liegt.

```text title=".gitignore"
.terraform/
*.tfstate
*.tfstate.*
```

## Einen Plan lesen

Vor jedem Plan führt Terraform einen **Refresh** durch: Es fragt den Provider nach jedem Objekt im State. Dann vergleicht es die echten Objekte mit deinem Code und markiert jede Änderung mit einem Symbol:

| Symbol | Aktion |
| --- | --- |
| `+` | Erstellen |
| `~` | Direkt aktualisieren |
| `-/+` | Löschen und dann durch einen Ersatz neu erstellen |
| `-` | Löschen |

Manche Argumente lassen sich an einem laufenden Objekt ändern. Füge dem Container `restart = "unless-stopped"` hinzu, und der Plan aktualisiert ihn direkt:

```text
  # docker_container.web will be updated in-place
  ~ resource "docker_container" "web" {
        id                                          = "229897e097fd..."
        name                                        = "tf-web"
      ~ restart                                     = "no" -> "unless-stopped"
        # (50 unchanged attributes hidden)
```

Andere nicht. Docker kann die Ports eines bestehenden Containers nicht ändern, deshalb ersetzt eine Änderung von `external = 8080` auf `8081` den Container:

```text
  # docker_container.web must be replaced
-/+ resource "docker_container" "web" {
      ...
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

`# forces replacement` zeigt auf das verantwortliche Argument. Ein Ersatz bedeutet einen kurzen Ausfall und bei einer Datenbank vielleicht verlorene Daten. Halte also danach Ausschau, bevor du `yes` eintippst.

Änderungen wandern auch an Referenzen entlang. Ändere das Image auf `nginx:1.31-alpine`, und das Image wird ersetzt. Dadurch bekommt es eine neue ID, und dadurch wird der Container ersetzt: `Plan: 2 to add, 0 to change, 2 to destroy.`

## Änderungen von Hand

In der letzten Lektion hast du den Container mit `docker rm` entfernt, und der Plan wollte ihn neu erstellen. Der Refresh hat festgestellt, dass er fehlt, und die Aufgabe von Terraform ist es, die echte Welt mit dem Code in Einklang zu bringen. Genauso gilt: Ändert jemand von Hand eine Einstellung, die der Code beschreibt, zum Beispiel mit `docker update --restart no tf-web`, macht das nächste `apply` die Änderung rückgängig. Nimm jede Änderung im Code vor.

## Probier es selbst

1. Füge `restart = "unless-stopped"` hinzu, wende die Änderung an und prüfe das Ergebnis mit `docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' tf-web`.
2. Ändere den externen Port auf 8081. Welche Zeile des Plans erklärt den Ersatz? Wende die Änderung an und öffne die neue Adresse.
3. Ändere das Image auf `nginx:1.31-alpine` und lies den Plan. Warum wird der Container ersetzt, obwohl du ihn nicht angefasst hast?

Wenn du fertig bist, führe `terraform destroy` aus und prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.

Als Nächstes: [Variablen und Outputs](03-variables-and-outputs.md).

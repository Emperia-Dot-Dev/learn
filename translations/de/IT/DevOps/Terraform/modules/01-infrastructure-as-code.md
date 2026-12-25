---
translationOf: f4ba55b6b6ff
title: Infrastructure as Code
description: Warum du Infrastruktur in Dateien beschreibst und wie Terraform daraus echte Ressourcen macht.
---

# Infrastructure as Code

**Infrastructure as Code** bedeutet, Server, Netzwerke, Datenbanken und alles andere in Textdateien zu beschreiben und sie von einem Werkzeug erstellen zu lassen. Die Dateien liegen in Git, also ist jede Änderung ein Commit: Sie lässt sich prüfen, bevor sie passiert, und alle können später sehen, wer sie vorgenommen hat und warum.

## Imperativ und deklarativ

Ein **imperatives** Skript zählt Schritte auf. Dieses hier funktioniert einmal:

```bash
docker run --detach --name web --publish 8080:80 nginx:1.30-alpine
```

Beim zweiten Mal schlägt es fehl, weil der Container schon existiert:

```text
docker: Error response from daemon: Conflict. The container name "/web" is already in use by container "bf3c9f94145c...". You have to remove (or rename) that container to be able to reuse that name.
```

Damit man es gefahrlos erneut ausführen kann, muss ein Skript alles selbst prüfen: Gibt es den Container schon, hat er die richtige Version, läuft er auf dem richtigen Port? Wenn du den Befehl ausgeführt hast, entferne den Container mit `docker rm --force web`.

Ein **deklaratives** Werkzeug geht andersherum vor. Du beschreibst das Ergebnis, das du willst, und das Werkzeug vergleicht es mit dem, was existiert, und ermittelt die Schritte. Terraform ist deklarativ, deshalb kannst du es gefahrlos zweimal ausführen: Beim zweiten Mal gibt es nichts zu tun.

## Terraform und seine Provider

Terraform liest Dateien mit der Endung `.tf`, geschrieben in einer Sprache namens HCL. Von sich aus weiß es nichts über Docker oder irgendeine Cloud. Das übernehmen **Provider**: Plugins, die deinen Code in Aufrufe einer API übersetzen. Es gibt Provider für AWS, Azure, Google Cloud, Kubernetes, GitHub und Tausende weitere. Dieser Kurs verwendet den Docker-Provider, damit alles auf deinem Rechner läuft. In einer Cloud haben die Ressourcen andere Namen, aber der Workflow ist derselbe. Vielleicht begegnet dir auch OpenTofu, ein Open-Source-Fork von Terraform: Es akzeptiert denselben Code, und du tippst `tofu`, wo dieser Kurs `terraform` tippt.

Installiere Terraform nach der Anleitung für dein System auf der [offiziellen Installationsseite](https://developer.hashicorp.com/terraform/install) und prüfe dann, ob es antwortet:

```console
$ terraform version
Terraform v1.17.3
on linux_amd64
```

## Eine erste Konfiguration

Erstelle einen leeren Ordner namens `hello-terraform` und darin eine Datei namens `main.tf`:

```terraform title="main.tf"
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

provider "docker" {}

resource "docker_image" "nginx" {
  name = "nginx:1.30-alpine"
}

resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = 8080
  }
}
```

- Der Block `terraform` führt die Provider auf, die dieser Code braucht. `~> 4.7` akzeptiert 4.7 und jede spätere 4.x, aber nicht 5.0, das das Verhalten des Codes ändern könnte.
- Der Block `provider` konfiguriert einen Provider. Leer verbindet er sich mit dem Docker auf deinem Rechner. Läuft Docker in einem anderen Kontext (welchem, zeigt `docker context ls`), setze die Umgebungsvariable `DOCKER_CONTEXT` auf dessen Namen.
- Jeder Block `resource` beschreibt etwas, das existieren soll: ein Image und einen Container, der daraus gestartet wird.

## Der Workflow

```mermaid
flowchart LR
    Init["terraform init"] --> Plan["terraform plan"] --> Apply["terraform apply"]
    Apply -- "Code ändern" --> Plan
    Apply --> Destroy["terraform destroy"]
```

**`terraform init`** bereitet den Ordner vor. Es lädt die Provider in einen versteckten Ordner `.terraform` herunter, hier `kreuzwerker/docker v4.7.0`, und endet mit `Terraform has been successfully initialized!`

**`terraform plan`** zeigt, was sich ändern würde, und ändert nichts. Es führt beide Ressourcen auf, hier siehst du das Image. `+` bedeutet *erstellen*, und manche Werte, etwa die ID des Images, sind erst bekannt, wenn es existiert:

```text
  # docker_image.nginx will be created
  + resource "docker_image" "nginx" {
      + id          = (known after apply)
      + image_id    = (known after apply)
      + name        = "nginx:1.30-alpine"
      + repo_digest = (known after apply)
    }

Plan: 2 to add, 0 to change, 0 to destroy.
```

**`terraform apply`** zeigt den Plan noch einmal und wartet, bis du `yes` eintippst:

```text
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 54s [id=sha256:83cc137be609...nginx:1.30-alpine]
docker_container.web: Creating...
docker_container.web: Creation complete after 5s [id=f2f4b531be5d...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

Öffne <http://localhost:8080>, um die Begrüßungsseite von nginx zu sehen. Führe dann noch einmal `terraform apply` aus. Wo das Skript fehlgeschlagen ist, sagt Terraform `No changes. Your infrastructure matches the configuration.`

**`terraform destroy`** entfernt alles, was die Konfiguration erstellt hat. Es zeigt vorher einen Plan mit `-` vor jeder Ressource und fragt nach `yes`.

## Probier es selbst

1. Führe `terraform apply` und dann `docker ps` aus. Woher kommen der Name und der Port des Containers?
2. Entferne den Container hinter dem Rücken von Terraform mit `docker rm --force tf-web` und führe dann `terraform plan` aus. Was will Terraform tun?
3. Führe `terraform destroy` aus, dann `docker ps --all` und `docker images nginx`. Was ist übrig?

Als Nächstes: [Ressourcen, Provider und State](02-resources-providers-and-state.md).

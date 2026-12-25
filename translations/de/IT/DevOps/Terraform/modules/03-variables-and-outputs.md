---
translationOf: f355a19b8164
title: Variablen und Outputs
description: Gib einer Konfiguration Eingaben und Outputs und halte Passwörter aus dem Code heraus.
---

# Variablen und Outputs

Bisher stand jeder Wert direkt im Code. Für einen einzigen Aufbau ist das in Ordnung, aber nicht, wenn derselbe Aufbau als Entwicklungs- und als Produktivkopie auf verschiedenen Ports laufen soll. **Variablen** sind die Eingaben einer Konfiguration, und **Outputs** sind das, was sie zurückmeldet.

Erstelle einen Ordner namens `sites`, kopiere die Blöcke `terraform` und `provider` aus Lektion 1 in eine Datei namens `providers.tf` und führe dort `terraform init` aus. Terraform liest alle `.tf`-Dateien eines Ordners als eine einzige Konfiguration, du kannst den Code also nach Zweck aufteilen.

## Eingabevariablen

```terraform title="variables.tf"
variable "environment" {
  description = "The environment this site belongs to: dev or prod."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be \"dev\" or \"prod\"."
  }
}

variable "port" {
  description = "The port on your machine that the site is published on."
  type        = number
}
```

`type` weist Werte der falschen Art zurück, `default` macht eine Variable optional, und `validation` fügt eine eigene Regel hinzu. Führst du später `terraform plan -var environment=staging` aus, bricht Terraform mit deiner Meldung ab: `The environment must be "dev" or "prod".`

## Variablen verwenden

```terraform title="main.tf"
locals {
  prefix = "tf-${var.environment}"
}

resource "docker_image" "nginx" {
  name = "nginx:1.31-alpine"
}

resource "docker_container" "site" {
  name  = "${local.prefix}-site"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.port
  }
}
```

Der Code liest eine Variable als `var.port`, und `${...}` setzt einen Wert in einen String ein. Ein **lokaler Wert** wie `local.prefix` gibt einem Ausdruck, den du mehr als einmal verwendest, einen Namen.

## Werte übergeben

`port` hat keinen Standardwert und braucht deshalb einen Wert. Terraform lädt `terraform.tfvars` von selbst, ebenso jede Datei, die auf `.auto.tfvars` endet:

```terraform title="terraform.tfvars"
port = 8080
```

Es gibt noch andere Wege. Werte auf der Kommandozeile, mit `-var port=8081` oder `-var-file=prod.tfvars`, haben Vorrang vor den Dateien. Die Dateien haben Vorrang vor Umgebungsvariablen wie `TF_VAR_port=8081`. Nach einer Variablen, die gar keinen Wert hat, wird gefragt, wenn du `plan` ausführst.

> [!WARNING]
> Eine weitere `.tfvars`-Datei ergibt noch keine zweite Umgebung. Dieser Ordner hat einen einzigen State, also *ersetzt* `terraform apply -var environment=prod` die Dev-Website durch eine Prod-Website. Jede Umgebung braucht ihren eigenen State, zum Beispiel ihren eigenen Ordner.

## Outputs

```terraform title="outputs.tf"
output "url" {
  description = "Where to open the site."
  value       = "http://localhost:${var.port}"
}
```

`terraform apply` gibt die Outputs am Ende aus: `url = "http://localhost:8080"`. `terraform output` gibt sie jederzeit erneut aus, und `terraform output -raw url` gibt den reinen Wert aus, für Skripte. Über Outputs reicht eine Konfiguration außerdem Werte an eine andere weiter, wie die nächste Lektion zeigt.

## Sensible Werte

Eine Datenbank braucht ein Passwort, und das Passwort darf nie im Code stehen. Deklariere es ohne Standardwert und markiere es als `sensitive`:

```terraform title="database.tf"
variable "db_password" {
  description = "Password of the postgres user in the database container."
  type        = string
  sensitive   = true
}

resource "docker_image" "postgres" {
  name         = "postgres:18-alpine"
  keep_locally = true
}

resource "docker_container" "db" {
  name  = "${local.prefix}-db"
  image = docker_image.postgres.image_id
  env   = ["POSTGRES_PASSWORD=${var.db_password}"]
}
```

`keep_locally = true` lässt das Image auf deinem Rechner, wenn du `destroy` ausführst. Setze das Passwort über eine Umgebungsvariable, und zwar so eingetippt, dass es weder auf dem Bildschirm erscheint noch in deinem Shell-Verlauf landet:

```bash
read -rs TF_VAR_db_password
export TF_VAR_db_password
```

Der Plan zeigt jetzt `env = (sensitive value)`. Ein Output, der das Passwort enthält, muss ebenfalls mit `sensitive = true` markiert sein, sonst weigert sich Terraform, einen Plan zu erstellen.

> [!CAUTION]
> `sensitive` verbirgt einen Wert nur auf dem Bildschirm. Der State speichert ihn im Klartext: Führ `grep POSTGRES_PASSWORD terraform.tfstate` aus und sieh selbst. Wer den State lesen kann, kann jedes Secret darin lesen.

## Probier es selbst

1. Führe `terraform apply` aus, öffne die Adresse, die es ausgibt, und wende die Konfiguration dann noch einmal mit `-var port=8081` an. Warum wird der Container ersetzt?
2. Führe `TF_VAR_port=8082 terraform plan` aus. Warum ändert sich nichts?
3. Füge einen Output mit dem Namen des Datenbank-Containers hinzu. Braucht er `sensitive = true`? Probier auch einen mit `docker_container.db.env` aus.

Als Nächstes: [viele Kopien und Module](04-many-copies-and-modules.md).

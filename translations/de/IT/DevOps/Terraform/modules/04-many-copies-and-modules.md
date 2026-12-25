---
translationOf: 50cd8b9db5a3
title: Viele Kopien und Module
description: Verpacke Code als Modul und erstelle davon eine Kopie pro Eintrag einer Map.
---

# Viele Kopien und Module

Zehn Websites, die sich nur in Name und Port unterscheiden, sollten keine zehn Kopien desselben Blocks brauchen. Ein **Modul** verpackt den Block einmal, und `for_each` erstellt so viele Kopien, wie du brauchst.

## Ein Modul für eine Website

Ein Modul ist ein Ordner mit `.tf`-Dateien. Seine Variablen sind seine Eingaben, seine Outputs seine Ergebnisse. Jede Konfiguration ist bereits ein Modul, das sogenannte *Root-Modul*. Erstelle im Ordner `sites` den Ordner `modules/site` mit vier Dateien:

```terraform title="modules/site/versions.tf"
terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}
```

```terraform title="modules/site/variables.tf"
variable "name" { type = string }
variable "image" { type = string }
variable "port" { type = number }
```

```terraform title="modules/site/main.tf"
resource "docker_container" "this" {
  name  = var.name
  image = var.image

  ports {
    internal = 80
    external = var.port
  }
}
```

```terraform title="modules/site/outputs.tf"
output "url" { value = "http://localhost:${var.port}" }
```

`versions.tf` ist wichtig: Ohne diese Datei sucht `terraform init` nach einem Provider namens `hashicorp/docker`, den es nicht gibt. Die Version bleibt im Root-Modul, das sie für alle festlegt.

## Eine Kopie pro Website: for_each

Ersetze im Root-Modul die Variable `port` durch eine Map und gib ihr einen Wert:

```terraform title="variables.tf"
variable "sites" {
  description = "One nginx container per site: its name and the port it is published on."
  type        = map(number)
}
```

```terraform title="terraform.tfvars"
sites = {
  blue  = 8081
  green = 8082
}
```

Ersetze in `main.tf` die Ressource `docker_container` durch einen Aufruf des Moduls und ändere den Output:

```terraform title="main.tf"
module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name  = "${local.prefix}-${each.key}"
  image = docker_image.nginx.image_id
  port  = each.value
}
```

```terraform title="outputs.tf"
output "urls" {
  description = "The address of each site."
  value       = { for name, site in module.site : name => site.url }
}
```

`for_each` erstellt eine Kopie pro Eintrag der Map. Innerhalb des Blocks ist `each.key` der Name der Website und `each.value` ihr Port. Jede Kopie hat eine eigene Adresse, etwa `module.site["blue"]`. Führe `terraform init` aus, damit Terraform das Modul findet. Der Plan löscht den alten Container und erstellt zwei neue, `Plan: 2 to add, 0 to change, 1 to destroy.`, und `apply` endet mit:

```text
urls = {
  "blue" = "http://localhost:8081"
  "green" = "http://localhost:8082"
}
```

`for_each` funktioniert in einem Ressourcenblock genauso. Bei echter Infrastruktur ändert sich die Adresse einer Ressource, wenn du sie in ein Modul verschiebst, und Terraform würde sie deshalb ersetzen. Ein Block `moved` sagt Terraform, dass die alte und die neue Adresse dasselbe Objekt sind.

## Warum nicht count?

Auch `count = 3` erstellt Kopien, nummeriert mit `[0]`, `[1]` und `[2]`. Bei einer Liste von Namen ist diese Nummer eine Position. Hier wurden drei Container mit `count = length(var.workers)` aus der Liste `["anna", "bo", "chen"]` erstellt. Entferne `anna`, und jeder Name nach ihr rückt einen Platz nach vorn, also wird jeder Container nach ihr ersetzt:

```text
  # docker_container.worker[0] must be replaced
      ~ name                                        = "tf-anna" -> "tf-bo" # forces replacement
  # docker_container.worker[1] must be replaced
      ~ name                                        = "tf-bo" -> "tf-chen" # forces replacement
  # docker_container.worker[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

Entfernst du mit `for_each` den Eintrag `blue` aus der Map, wird `module.site["blue"]` entfernt und sonst nichts. Verwende `count` für identische Kopien und `for_each`, sobald Kopien Namen haben.

## Module von anderswo

Die `source` eines Moduls kann auch die [Terraform Registry](https://registry.terraform.io/) oder ein Git-Repository sein. Lege seine Version fest, so wie du es bei Providern tust: Ein Modul aus der Registry nimmt ein Argument `version`, eine Git-Adresse ein Tag wie `?ref=v1.2.0`. Lies ein Modul, bevor du es verwendest: Es läuft mit deinen Zugangsdaten.

## Probier es selbst

1. Füge `terraform.tfvars` eine dritte Website hinzu. Welche Adresse hat sie im Plan, und ändert sich sonst etwas?
2. Entferne `blue` aus der Map. Welche Ressourcen löscht der Plan?
3. Füge dem Modul eine Variable `restart` mit dem Standardwert `"no"` hinzu und setze im Aufruf des Moduls `restart = "unless-stopped"`. Wie viele Container ändern sich, und wie?

Als Nächstes: [im Team arbeiten](05-working-in-a-team.md).

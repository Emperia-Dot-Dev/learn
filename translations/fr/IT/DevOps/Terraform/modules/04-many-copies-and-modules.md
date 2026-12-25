---
translationOf: 50cd8b9db5a3
title: Plusieurs copies et modules
description: Empaquetez du code sous forme de module, et créez-en une copie par élément d’une map.
---

# Plusieurs copies et modules

Dix sites qui ne diffèrent que par leur nom et leur port ne devraient pas demander dix copies du même bloc. Un **module** empaquette le bloc une seule fois, et `for_each` fait autant de copies qu’il vous en faut.

## Un module pour un site

Un module est un dossier de fichiers `.tf`. Ses variables sont ses entrées, ses sorties sont ses résultats. Chaque configuration en est déjà un, appelé *module racine*. Dans le dossier `sites`, créez `modules/site` avec quatre fichiers :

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

`versions.tf` compte : sans lui, `terraform init` cherche un provider nommé `hashicorp/docker`, qui n’existe pas. La version reste dans le module racine, qui la choisit pour tout le monde.

## Une copie par site : for_each

Dans le module racine, remplacez la variable `port` par une map, et donnez-lui une valeur :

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

Dans `main.tf`, remplacez la ressource `docker_container` par un appel au module, et modifiez la sortie :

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

`for_each` fait une copie par entrée de la map. À l’intérieur du bloc, `each.key` est le nom du site et `each.value` son port. Chaque copie a sa propre adresse, comme `module.site["blue"]`. Lancez `terraform init` pour que Terraform trouve le module. Le plan détruit l’ancien conteneur et en crée deux nouveaux, `Plan: 2 to add, 0 to change, 1 to destroy.`, et `apply` se termine par :

```text
urls = {
  "blue" = "http://localhost:8081"
  "green" = "http://localhost:8082"
}
```

`for_each` fonctionne de la même façon sur un bloc de ressource. Sur une vraie infrastructure, déplacer une ressource dans un module change son adresse, donc Terraform la remplacerait ; un bloc `moved` indique à Terraform que l’ancienne et la nouvelle adresse désignent le même objet.

## Pourquoi pas count ?

`count = 3` fait aussi des copies, numérotées `[0]`, `[1]` et `[2]`. Avec une liste de noms, ce numéro est une position. Ici, trois conteneurs ont été créés avec `count = length(var.workers)` à partir de la liste `["anna", "bo", "chen"]`. Retirez `anna`, et chaque nom qui la suit remonte d’une place, donc chaque conteneur qui la suit est remplacé :

```text
  # docker_container.worker[0] must be replaced
      ~ name                                        = "tf-anna" -> "tf-bo" # forces replacement
  # docker_container.worker[1] must be replaced
      ~ name                                        = "tf-bo" -> "tf-chen" # forces replacement
  # docker_container.worker[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

Avec `for_each`, retirer `blue` de la map supprime `module.site["blue"]` et rien d’autre. Gardez `count` pour des copies identiques, et utilisez `for_each` dès que les copies ont un nom.

## Des modules venus d’ailleurs

La `source` d’un module peut aussi être le [Terraform Registry](https://registry.terraform.io/) ou un dépôt Git. Épinglez sa version comme vous épinglez celle des providers : un module du Registry prend un argument `version`, et une adresse Git un tag, comme `?ref=v1.2.0`. Lisez un module avant de l’utiliser : il s’exécute avec vos identifiants.

## À vous de jouer

1. Ajoutez un troisième site dans `terraform.tfvars`. Quelle est son adresse dans le plan, et est-ce que quelque chose d’autre change ?
2. Retirez `blue` de la map. Quelles ressources le plan détruit-il ?
3. Ajoutez au module une variable `restart` dont la valeur par défaut est `"no"`, et indiquez `restart = "unless-stopped"` dans l’appel du module. Combien de conteneurs changent, et de quelle façon ?

Ensuite : [travailler en équipe](05-working-in-a-team.md).

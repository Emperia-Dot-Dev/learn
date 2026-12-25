---
translationOf: f355a19b8164
title: Variables et sorties
description: Donnez des entrées et des sorties à une configuration, et tenez les mots de passe à l’écart du code.
---

# Variables et sorties

Jusqu’ici, chaque valeur était écrite en dur dans le code. Ça va pour une fois, mais pas quand la même installation doit tourner en deux exemplaires, un de développement et un de production, sur des ports différents. Les **variables** sont les entrées d’une configuration, et les **sorties** (outputs) sont ce qu’elle renvoie.

Créez un dossier nommé `sites`, copiez les blocs `terraform` et `provider` de la leçon 1 dans un fichier nommé `providers.tf`, et lancez `terraform init` dans ce dossier. Terraform lit tous les fichiers `.tf` d’un dossier comme une seule configuration : vous pouvez donc répartir le code selon son rôle.

## Les variables d’entrée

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

`type` refuse les valeurs du mauvais type, `default` rend une variable facultative, et `validation` ajoute une règle de votre choix. Lancez plus tard `terraform plan -var environment=staging`, et Terraform s’arrête avec votre message : `The environment must be "dev" or "prod".`

## Les utiliser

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

Le code lit une variable sous la forme `var.port`, et `${...}` insère une valeur dans une chaîne. Une **valeur locale** comme `local.prefix` donne un nom à une expression que vous utilisez plus d’une fois.

## Donner des valeurs

`port` n’a pas de valeur par défaut, donc il lui faut une valeur. Terraform charge de lui-même `terraform.tfvars`, ainsi que tout fichier dont le nom se termine par `.auto.tfvars` :

```terraform title="terraform.tfvars"
port = 8080
```

Il existe d’autres moyens. Les valeurs données en ligne de commande, avec `-var port=8081` ou `-var-file=prod.tfvars`, l’emportent sur les fichiers. Les fichiers l’emportent sur les variables d’environnement comme `TF_VAR_port=8081`. Une variable qui n’a aucune valeur est demandée quand vous lancez `plan`.

> [!WARNING]
> Un autre fichier `.tfvars` ne crée pas un deuxième environnement. Ce dossier a un seul état, donc `terraform apply -var environment=prod` *remplace* le site de dev par un site de prod. Chaque environnement a besoin de son propre état, par exemple de son propre dossier.

## Les sorties

```terraform title="outputs.tf"
output "url" {
  description = "Where to open the site."
  value       = "http://localhost:${var.port}"
}
```

`terraform apply` affiche les sorties à la fin : `url = "http://localhost:8080"`. `terraform output` les affiche de nouveau à tout moment, et `terraform output -raw url` affiche la valeur brute, pour les scripts. Les sorties sont aussi le moyen par lequel une configuration transmet des valeurs à une autre, comme le montre la leçon suivante.

## Les valeurs sensibles

Une base de données a besoin d’un mot de passe, et ce mot de passe ne doit jamais se trouver dans le code. Déclarez-le sans valeur par défaut, et marquez-le `sensitive` :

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

`keep_locally = true` laisse l’image sur votre machine quand vous lancez `destroy`. Définissez le mot de passe par une variable d’environnement, saisie de façon à ne pas s’afficher à l’écran ni atterrir dans l’historique de votre shell :

```bash
read -rs TF_VAR_db_password
export TF_VAR_db_password
```

Le plan affiche maintenant `env = (sensitive value)`. Une sortie qui contient le mot de passe doit elle aussi être marquée `sensitive = true`, sinon Terraform refuse de faire le plan.

> [!CAUTION]
> `sensitive` ne fait que masquer une valeur à l’écran. L’état l’enregistre en clair : lancez `grep POSTGRES_PASSWORD terraform.tfstate` et vous verrez. Quiconque peut lire l’état peut lire tous les secrets qu’il contient.

## À vous de jouer

1. Lancez `terraform apply`, ouvrez l’adresse qu’il affiche, puis appliquez de nouveau avec `-var port=8081`. Pourquoi le conteneur est-il remplacé ?
2. Lancez `TF_VAR_port=8082 terraform plan`. Pourquoi rien ne change-t-il ?
3. Ajoutez une sortie avec le nom du conteneur de la base de données. A-t-elle besoin de `sensitive = true` ? Essayez aussi avec `docker_container.db.env`.

Ensuite : [plusieurs copies et modules](04-many-copies-and-modules.md).

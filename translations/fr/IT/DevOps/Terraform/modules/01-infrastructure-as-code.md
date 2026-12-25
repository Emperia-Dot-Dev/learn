---
translationOf: f4ba55b6b6ff
title: L’infrastructure as code
description: Pourquoi décrire l’infrastructure dans des fichiers, et comment Terraform les transforme en vraies ressources.
---

# L’infrastructure as code

L’**infrastructure as code** consiste à décrire les serveurs, les réseaux, les bases de données et tout le reste dans des fichiers texte, et à laisser un outil les créer. Les fichiers vivent dans Git, donc chaque modification est un commit : elle peut être relue avant d’avoir lieu, et chacun peut voir plus tard qui l’a faite et pourquoi.

## Impératif et déclaratif

Un script **impératif** énumère des étapes. Celui-ci fonctionne une fois :

```bash
docker run --detach --name web --publish 8080:80 nginx:1.30-alpine
```

La deuxième fois, il échoue, parce que le conteneur existe déjà :

```text
docker: Error response from daemon: Conflict. The container name "/web" is already in use by container "bf3c9f94145c...". You have to remove (or rename) that container to be able to reuse that name.
```

Pour pouvoir être relancé sans risque, un script doit tout vérifier lui-même : le conteneur existe-t-il, est-ce la bonne version, sur le bon port ? Si vous avez lancé la commande, supprimez le conteneur avec `docker rm --force web`.

Un outil **déclaratif** fonctionne dans l’autre sens. Vous décrivez le résultat que vous voulez ; l’outil le compare avec ce qui existe et en déduit les étapes. Terraform est déclaratif, donc le lancer deux fois ne pose aucun problème : la deuxième fois, il n’y a rien à faire.

## Terraform et ses providers

Terraform lit les fichiers dont le nom se termine par `.tf`, écrits dans un langage appelé HCL. À lui seul, il ne sait rien de Docker ni d’aucun cloud. Ce sont les **providers** qui s’en chargent : des plugins qui transforment votre code en appels à une API. Il existe des providers pour AWS, Azure, Google Cloud, Kubernetes, GitHub et des milliers d’autres. Ce cours utilise le provider Docker, donc tout tourne sur votre machine. Dans un cloud, les ressources portent d’autres noms, mais le cycle de travail est le même. Vous croiserez peut-être aussi OpenTofu, un fork open source de Terraform : il accepte le même code, et vous tapez `tofu` là où ce cours tape `terraform`.

Installez Terraform en suivant les instructions pour votre système sur la [page d’installation officielle](https://developer.hashicorp.com/terraform/install), puis vérifiez qu’il répond :

```console
$ terraform version
Terraform v1.17.3
on linux_amd64
```

## Une première configuration

Créez un dossier vide nommé `hello-terraform`, et dedans un fichier nommé `main.tf` :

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

- Le bloc `terraform` liste les providers dont ce code a besoin. `~> 4.7` accepte la 4.7 et toute version 4.x ultérieure, mais pas la 5.0, qui pourrait changer le comportement du code.
- Le bloc `provider` configure un provider. Vide, il se connecte au Docker de votre machine. Si Docker tourne dans un autre contexte (`docker context ls` indique lequel), donnez son nom à la variable d’environnement `DOCKER_CONTEXT`.
- Chaque bloc `resource` décrit une chose qui doit exister : une image, et un conteneur démarré à partir d’elle.

## Le cycle de travail

```mermaid
flowchart LR
    Init["terraform init"] --> Plan["terraform plan"] --> Apply["terraform apply"]
    Apply -- "modifier le code" --> Plan
    Apply --> Destroy["terraform destroy"]
```

**`terraform init`** prépare le dossier. Il télécharge les providers dans un dossier caché `.terraform`, ici `kreuzwerker/docker v4.7.0`, et se termine par `Terraform has been successfully initialized!`

**`terraform plan`** montre ce qui changerait, et ne change rien. Il liste les deux ressources ; voici l’image. `+` signifie *créer*, et certaines valeurs, comme l’ID de l’image, ne sont connues qu’une fois qu’elle existe :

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

**`terraform apply`** affiche de nouveau le plan et attend que vous tapiez `yes` :

```text
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 54s [id=sha256:83cc137be609...nginx:1.30-alpine]
docker_container.web: Creating...
docker_container.web: Creation complete after 5s [id=f2f4b531be5d...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

Ouvrez <http://localhost:8080> pour voir la page d’accueil de nginx. Lancez ensuite `terraform apply` une deuxième fois. Là où le script échouait, Terraform répond `No changes. Your infrastructure matches the configuration.`

**`terraform destroy`** supprime tout ce que la configuration a créé. Il affiche d’abord un plan avec un `-` devant chaque ressource, et demande `yes`.

## À vous de jouer

1. Lancez `terraform apply`, puis `docker ps`. D’où viennent le nom et le port du conteneur ?
2. Supprimez le conteneur dans le dos de Terraform avec `docker rm --force tf-web`, puis lancez `terraform plan`. Que veut faire Terraform ?
3. Lancez `terraform destroy`, puis `docker ps --all` et `docker images nginx`. Que reste-t-il ?

Ensuite : [ressources, providers et état](02-resources-providers-and-state.md).

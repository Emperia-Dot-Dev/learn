---
translationOf: 2cc8e7f51fa6
title: Ressources, providers et état
description: Comment Terraform relie votre code à des objets réels, et comment lire un plan avant de l’approuver.
---

# Ressources, providers et état

Dans la leçon précédente, le deuxième `apply` savait qu’il n’y avait plus rien à faire. Cette leçon montre comment Terraform le sait, et comment lire ce qu’il vous dit avant qu’il agisse. Continuez à travailler dans `hello-terraform`, et lancez d’abord `terraform apply` si vous avez tout détruit.

## Ressources et références

```terraform
resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id
}
```

- `docker_container` est le **type** de la ressource. Son préfixe, `docker`, désigne le provider qui la gère.
- `web` est un **nom local**, qui n’existe qu’à l’intérieur de Terraform. Le type et le nom forment ensemble l’**adresse** : `docker_container.web`.
- `name` et `image` sont des **arguments**, que vous définissez. Une ressource a aussi des **attributs**, que le provider remplit une fois l’objet créé, comme l’`image_id` de l’image.

`docker_image.nginx.image_id` est une **référence**, et elle crée une **dépendance** : Terraform crée l’image avant le conteneur, et les détruit dans l’ordre inverse. Les ressources qui ne dépendent pas les unes des autres sont créées en parallèle. Vous indiquez rarement l’ordre vous-même : `depends_on` existe pour les rares liens qu’aucune référence ne montre.

## Le fichier de verrouillage

`terraform init` a écrit `.terraform.lock.hcl`, qui note la version exacte du provider qu’il a choisie, avec les sommes de contrôle du téléchargement. Faites un commit de ce fichier. Toute personne qui lance `init` obtient alors la même version, jusqu’à ce que quelqu’un lance volontairement `terraform init -upgrade`. Le dossier `.terraform` n’est qu’un cache de téléchargement, et reste hors de Git.

## Le fichier d’état

Après le premier `apply`, un fichier nommé `terraform.tfstate` est apparu. C’est la mémoire de Terraform : un fichier JSON qui associe chaque adresse de votre code à un objet réel.

```console
$ terraform state list
docker_container.web
docker_image.nginx
```

`terraform state show docker_container.web` affiche tout ce que Terraform sait du conteneur, y compris son ID. Sans cette trace, Terraform ne pourrait pas distinguer *son* conteneur de n’importe quel autre. Deux règles en découlent :

- **Ne modifiez jamais l’état à la main.** Une seule erreur, et Terraform oublie une ressource, ou essaie d’en créer une qui existe déjà. Les commandes `terraform state mv` et `terraform state rm` existent pour les rares réparations.
- **N’en faites jamais de commit.** Il contient tous les attributs en clair, mots de passe compris, et une copie dans Git n’est plus à jour dès que quelqu’un d’autre fait un apply. [La dernière leçon](05-working-in-a-team.md) montre où se trouve l’état quand on travaille en équipe.

```text title=".gitignore"
.terraform/
*.tfstate
*.tfstate.*
```

## Lire un plan

Avant chaque plan, Terraform **rafraîchit** l’état : il interroge le provider sur chaque objet qui s’y trouve. Il compare ensuite les objets réels avec votre code, et marque chaque modification d’un symbole :

| Symbole | Action |
| --- | --- |
| `+` | Créer |
| `~` | Modifier sur place |
| `-/+` | Détruire, puis créer un remplaçant |
| `-` | Détruire |

Certains arguments peuvent changer sur un objet en marche. Ajoutez `restart = "unless-stopped"` au conteneur, et le plan le modifie sur place :

```text
  # docker_container.web will be updated in-place
  ~ resource "docker_container" "web" {
        id                                          = "229897e097fd..."
        name                                        = "tf-web"
      ~ restart                                     = "no" -> "unless-stopped"
        # (50 unchanged attributes hidden)
```

D’autres non. Docker ne peut pas changer les ports d’un conteneur existant, donc remplacer `external = 8080` par `8081` remplace le conteneur :

```text
  # docker_container.web must be replaced
-/+ resource "docker_container" "web" {
      ...
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

`# forces replacement` désigne l’argument responsable. Un remplacement signifie une courte interruption de service, et pour une base de données peut-être des données perdues : cherchez-le avant de taper `yes`.

Les modifications se propagent aussi le long des références. Remplacez l’image par `nginx:1.31-alpine` et l’image est remplacée, ce qui lui donne un nouvel ID, ce qui remplace le conteneur : `Plan: 2 to add, 0 to change, 2 to destroy.`

## Les modifications faites à la main

Dans la leçon précédente, vous avez supprimé le conteneur avec `docker rm`, et le plan voulait le recréer. Le rafraîchissement a constaté sa disparition, et le travail de Terraform est de faire correspondre le monde réel au code. De la même façon, si quelqu’un modifie à la main un réglage que le code décrit, par exemple avec `docker update --restart no tf-web`, le prochain `apply` le rétablit. Faites chaque modification dans le code.

## À vous de jouer

1. Ajoutez `restart = "unless-stopped"`, appliquez, et vérifiez le résultat avec `docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' tf-web`.
2. Remplacez le port externe par 8081. Quelle ligne du plan explique le remplacement ? Appliquez, et ouvrez la nouvelle adresse.
3. Remplacez l’image par `nginx:1.31-alpine` et lisez le plan. Pourquoi le conteneur est-il remplacé alors que vous n’y avez pas touché ?

Quand vous avez terminé, lancez `terraform destroy` et vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).

Ensuite : [variables et sorties](03-variables-and-outputs.md).

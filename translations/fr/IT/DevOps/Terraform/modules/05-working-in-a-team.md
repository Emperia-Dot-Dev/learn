---
translationOf: 7b5d056fd89f
title: Travailler en équipe
description: Partagez l’état en toute sécurité, vérifiez chaque modification automatiquement, et tenez les secrets hors du dépôt.
---

# Travailler en équipe

En solo, garder le fichier d’état sur votre ordinateur portable ne pose pas de problème. En équipe, si : chacun aurait une copie différente, et deux personnes qui font un apply en même temps écraseraient le travail l’une de l’autre. Cette leçon déplace l’état vers un endroit partagé, et confie la vérification de chaque modification à un pipeline.

## État distant et verrouillage

Un **backend** décide où l’état est conservé. Celui par défaut, `local`, est le fichier que vous avez utilisé jusqu’ici. Les équipes en utilisent un distant : un stockage dans le cloud chez AWS, Azure ou Google Cloud, HCP Terraform, ou une base de données PostgreSQL, entre autres. Un bon backend **verrouille** aussi l’état : pendant qu’une personne lance `apply`, tous les autres attendent.

Vous pouvez essayer avec PostgreSQL dans un conteneur. Saisissez un mot de passe pour lui, puis démarrez-le :

```bash
read -rs PGPASSWORD
export PGPASSWORD
docker run --detach --name tf-state --env POSTGRES_PASSWORD="$PGPASSWORD" --publish 5432:5432 postgres:18-alpine
```

Ajoutez un bloc `backend` vide dans le bloc `terraform` de `providers.tf`. L’adresse vient de la variable d’environnement `PG_CONN_STR` et le mot de passe de `PGPASSWORD`, si bien que le code ne dit rien de l’endroit où se trouve l’état ni de la façon de s’y connecter :

```terraform {2}
terraform {
  backend "pg" {}

  required_providers {
```

```bash
export PG_CONN_STR="postgres://postgres@localhost:5432/postgres?sslmode=disable"
terraform init -migrate-state
```

`init` trouve votre état local et demande `Do you want to copy existing state to the new backend?` Répondez `yes`. Désormais, chaque commande lit et écrit l’état dans la base de données. `sslmode=disable` n’est acceptable que pour une base de données sur votre propre machine ; une base partagée doit utiliser TLS.

L’ancien `terraform.tfstate` est maintenant vide, mais `terraform.tfstate.backup` en contient toujours une copie complète, mot de passe compris. Supprimez les deux fichiers.

Pour voir le verrou, ajoutez un site dans `terraform.tfvars`, lancez `terraform apply`, et laissez-le attendre à sa question. Dans un deuxième terminal, avec les mêmes variables d’environnement, lancez `terraform plan` :

```text
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        cbab608f-9189-8cbe-6089-b40f9592aee6
...
Terraform acquires a state lock to protect the state from being written
by multiple users at the same time.
```

Si une exécution qui a planté laisse un verrou derrière elle, `terraform force-unlock` suivi de l’ID du verrou le libère. Ne l’utilisez qu’avec la certitude que plus personne n’est en train de lancer Terraform.

## Mettre en forme et valider

`terraform fmt` réécrit vos fichiers dans le style standard, pour que les relectures portent sur le contenu et pas sur les espaces. `terraform validate` vérifie le code sans contacter aucune API, et repère les fautes de frappe comme celle-ci :

```text
Error: Unsupported argument

  on main.tf line 15, in module "site":
  15:   prot  = each.value

An argument named "prot" is not expected here. Did you mean "port"?
```

## Les plans en CI

Relisez le plan, puis appliquez exactement ce que vous avez relu. `-out` enregistre un plan dans un fichier, et `apply` avec ce fichier ne repose pas la question et ne fait rien d’autre :

```bash
terraform plan -out=tfplan
terraform apply tfplan
```

Si l’état a changé entre-temps, Terraform refuse avec `Saved plan is stale`. Un fichier de plan contient des secrets, comme l’état, donc ajoutez `tfplan` à `.gitignore`.

En équipe, un pipeline vérifie chaque pull request, et les relecteurs lisent le plan à côté du code. Avec GitHub Actions :

```yaml title=".github/workflows/terraform.yml"
name: Terraform

on:
  pull_request:

permissions:
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    env:
      PG_CONN_STR: ${{ secrets.PG_CONN_STR }}
      PGPASSWORD: ${{ secrets.PGPASSWORD }}
      TF_VAR_db_password: ${{ secrets.DB_PASSWORD }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false
```

`fmt -check` ne modifie rien ; il échoue si un fichier n’est pas mis en forme. `-input=false` fait échouer Terraform au lieu d’attendre une réponse que personne ne peut donner. Les valeurs viennent des secrets du dépôt, comme le feraient les identifiants d’un fournisseur de cloud. Ne donnez au pipeline que l’accès dont il a besoin. Faire un plan ne fait que *lire* l’infrastructure, donc les identifiants utilisés pour les pull requests peuvent être en lecture seule, et seul le job qui applique, après la fusion, reçoit le droit de modifier les choses.

## Tenir les secrets hors du code

N’écrivez jamais un mot de passe dans un fichier `.tf` ou dans un fichier `.tfvars` qui fait partie d’un commit : Git garde toutes les anciennes versions, donc le supprimer plus tard ne sert à rien. Transmettez les secrets par des variables `TF_VAR_`, par les secrets de votre CI ou par un gestionnaire de secrets. Et protégez l’état comme les secrets qu’il contient : seules les personnes et les pipelines qui lancent Terraform doivent pouvoir le lire.

## À vous de jouer

1. Lancez `docker exec tf-state psql --username postgres --command 'select name from terraform_remote_state.states;'`. Qu’est-ce qui est enregistré dans la base de données ?
2. Enregistrez un plan avec `-out=tfplan`, appliquez une autre modification, puis lancez `terraform apply tfplan`. Que dit Terraform, et pourquoi est-ce plus sûr ?
3. Cassez exprès l’indentation d’un fichier et lancez `terraform fmt -check`. Lancez ensuite `terraform fmt` et regardez de nouveau le fichier.

Quand vous avez terminé, lancez `terraform destroy`, puis `docker rm --force --volumes tf-state`. Vérifiez ensuite ce que vous avez appris avec le [quiz final](../quizzes/final-quiz.md).

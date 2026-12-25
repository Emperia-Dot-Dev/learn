---
translationOf: b6b30ec839d2
title: Quiz final
description: Versions, variables, copies, état partagé et plans enregistrés. Terminez d’abord les leçons.
---

## Les contraintes de version

Le code demande le provider Docker avec `version = "~> 4.7"`. Quelles versions `terraform init` peut-il choisir ?

- [x] 4.7.0
- [x] 4.9.1
- [ ] 5.0.0
- [ ] 4.6.2

Explanation: `~> 4.7` accepte la 4.7 et toutes les versions 4.x ultérieures. Il exclut la 5.0, parce qu’une nouvelle version majeure peut changer le comportement du code, ainsi que tout ce qui est antérieur à la 4.7.

## Les variables sensibles

Une variable est déclarée avec `sensitive = true`. Quelles affirmations sont vraies ?

- [x] Le plan affiche `(sensitive value)` à la place de la valeur
- [x] Une sortie qui la contient doit elle aussi être marquée `sensitive = true`
- [ ] Sa valeur est chiffrée dans l’état

Explanation: `sensitive` ne fait que tenir la valeur à l’écart de l’écran. L’état l’enregistre en clair, et c’est pour cela que l’état doit être protégé comme un mot de passe.

## count et for_each

Trois conteneurs ont été créés avec `count = length(var.workers)` à partir de la liste `["anna", "bo", "chen"]`, chacun portant le nom de son entrée. Vous retirez `"anna"` de la liste. Que fait le plan ?

- [ ] Il détruit le conteneur d’anna et ne touche pas aux autres
- [x] Il remplace les conteneurs en `[0]` et `[1]`, et détruit celui en `[2]`
- [ ] Rien, parce que le nombre de conteneurs ne fait pas partie du plan

Explanation: Avec `count`, une adresse est une position dans la liste. Retirer la première entrée fait remonter tous les autres noms d’une place, donc les conteneurs à ces positions reçoivent de nouveaux noms et sont remplacés. Avec `for_each` sur des entrées nommées, seule l’entrée retirée serait détruite.

## Tenir un mot de passe hors du code

Quelle variable convient pour le mot de passe d’une base de données ?

- [ ] Une valeur par défaut, pour que personne n’ait à la saisir

  ```terraform
  variable "db_password" {
    type    = string
    default = "hunter2"
  }
  ```

- [x] Pas de valeur par défaut, marquée sensible, et définie avec `TF_VAR_db_password`

  ```terraform
  variable "db_password" {
    type      = string
    sensitive = true
  }
  ```

Explanation: Une valeur par défaut fait partie du code, et Git la garde dans l’historique même après que vous l’avez supprimée. Sans valeur par défaut, la valeur vient de l’environnement, ou des secrets de votre CI, et n’entre jamais dans le dépôt.

## L’état distant

Pourquoi une équipe garde-t-elle son état dans un backend distant qui gère le verrouillage ?

- [x] Tout le monde travaille à partir du même état, à jour
- [x] Deux personnes ne peuvent pas écrire l’état en même temps
- [ ] On peut alors faire un commit de l’état dans Git sans risque
- [ ] Les secrets sont retirés de l’état

Explanation: Un backend distant donne à tout le monde une seule copie partagée, et le verrou fait attendre une deuxième exécution, ou la fait échouer avec `Error acquiring the state lock`. L’état contient toujours des secrets, donc l’accès au backend doit être restreint.

## Les plans enregistrés

Un pipeline lance `terraform plan -out=tfplan`. Avant que quiconque l’applique, quelqu’un d’autre dans l’équipe applique une autre modification. Vous lancez ensuite `terraform apply tfplan`. Que se passe-t-il ?

- [ ] Terraform applique quand même le plan enregistré
- [ ] Terraform fait un nouveau plan et l’applique sans rien demander
- [x] Terraform refuse, parce que le plan enregistré est périmé

Explanation: Un plan enregistré n’est valable que pour l’état à partir duquel il a été fait. Si l’état a changé depuis, Terraform s’arrête avec `Saved plan is stale`, et vous faites et relisez un nouveau plan.

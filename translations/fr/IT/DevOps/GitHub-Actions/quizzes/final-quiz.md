---
translationOf: a8c7d5462d5e
title: Quiz final
description: Secrets, permissions, publication et déploiements. Terminez d’abord les leçons.
---

## Entrées non fiables

Une étape affiche le titre d’une issue. Quelle version est sûre, quel que soit le contenu du titre ?

- [ ] Mettre l’expression entre guillemets doubles

  ```yaml
  - run: echo "${{ github.event.issue.title }}"
  ```

- [ ] Mettre l’expression entre guillemets simples

  ```yaml
  - run: echo '${{ github.event.issue.title }}'
  ```

- [x] Transmettre le titre par une variable d’environnement

  ```yaml
  - env:
      TITLE: ${{ github.event.issue.title }}
    run: echo "$TITLE"
  ```

Explanation: GitHub écrit la valeur de `${{ }}` dans le script avant que bash le lise, donc le titre devient une partie du code. Les guillemets simples ont l’air plus sûrs, mais un titre qui contient `'` les referme tout simplement, comme dans `x'; whoami; echo '`. Seule la variable d’environnement garde le script fixe et le titre à l’état de données.

## Les permissions d’un job

Le workflow indique `permissions: contents: read` tout en haut. L’un de ses jobs indique `permissions: packages: write`. Que peut faire le jeton de ce job ?

- [ ] Lire le contenu et écrire des packages
- [x] Écrire des packages ; toutes les autres permissions sont à `none`
- [ ] Tout, parce qu’un job peut passer outre les restrictions de son workflow

Explanation: Les `permissions:` d’un job remplacent la liste du workflow au lieu de s’y ajouter, et chaque permission qui n’est pas listée passe à `none`. C’est pour cela que le job de l’image de ce cours liste de nouveau `contents: read`.

## Les pull requests venant de forks

Vous voulez lancer les tests de chaque pull request, y compris celles qui viennent de forks. Quel déclencheur le workflow doit-il utiliser ?

- [x] `pull_request`
- [ ] `pull_request_target`, avec `actions/checkout` pointé sur la pull request
- [ ] `push`, parce que les forks poussent dans votre dépôt

Explanation: Pour une pull request venant d’un fork, `pull_request` exécute son code sans vos secrets et avec un jeton en lecture seule, ce qui est exactement ce qu’il faut donner à du code non fiable. `pull_request_target` s’exécute avec vos secrets et un jeton capable d’écrire, donc y exécuter le code d’un fork revient à donner les deux à une personne extérieure.

## Quels événements publient

Un workflow est déclenché par `push` sur `main` et sur les tags `v*`, et par `pull_request`. Son job de l’image a `if: github.event_name == 'push'`. Lesquels de ces cas publient une image ?

- [x] Un push sur `main`
- [x] Le push du tag `v1.2.0`
- [ ] L’ouverture d’une pull request qui vise `main`
- [ ] Un push sur une branche nommée `feature`

Explanation: Les push sur `main` et les push de tags de version ont tous deux le nom d’événement `push`, donc le job s’exécute. Une pull request est un événement `pull_request`, et le `if:` la fait sauter. Un push sur `feature` ne correspond à aucun déclencheur, donc le workflow ne démarre même pas.

## Garder le rapport

Un test échoue, et vous voulez quand même que l’étape qui envoie le rapport de test s’exécute. De quelle condition cette étape a-t-elle besoin ?

- [ ] Aucune : toutes les étapes d’un job s’exécutent toujours
- [ ] `if: ${{ success() }}`
- [x] `if: ${{ !cancelled() }}`

Explanation: Sans condition, une étape ne s’exécute que si toutes les étapes précédentes ont réussi, et c’est aussi ce que signifie `success()`. `!cancelled()` exécute l’étape même après un échec, et ne la laisse de côté que si l’exécution a été annulée.

## Les approbations

Le job de déploiement utilise `environment: production`, qui a des relecteurs obligatoires et un secret `DEPLOY_HOOK_URL`. Lesquelles de ces affirmations sont vraies ?

- [x] Le job attend qu’un relecteur l’approuve
- [x] Le job ne peut lire `DEPLOY_HOOK_URL` qu’après l’approbation
- [ ] Tous les jobs du workflow peuvent lire les secrets de l’environnement
- [ ] Une pull request qui supprime `environment: production` du job peut quand même lire `DEPLOY_HOOK_URL`

Explanation: Les règles d’un environnement doivent être respectées avant qu’un job qui l’utilise soit envoyé à un runner, et ses secrets ne sont donnés qu’à ce job. Supprimer `environment:` supprime bien l’approbation, mais aussi tous les secrets de l’environnement.

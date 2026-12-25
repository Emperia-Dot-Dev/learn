---
translationOf: b00d677a38ed
title: Secrets et sécurité
description: Stockez les identifiants en lieu sûr, ne donnez au GITHUB_TOKEN que l’accès dont il a besoin, et tenez le texte non fiable à l’écart de vos scripts shell.
---

# Secrets et sécurité

Un workflow exécute du code sur une machine qui peut lire vos secrets et, souvent, écrire dans votre dépôt. Toute personne qui peut changer ce que fait ce code obtient le même pouvoir. Cette leçon présente les habitudes qui le gardent entre de bonnes mains.

## Secrets et variables

Certaines valeurs ne doivent jamais figurer dans un commit : mots de passe, clés d’API, adresse de déploiement contenant un jeton. Stockez-les dans **Settings > Secrets and variables > Actions > New repository secret**. GitHub les chiffre, personne ne peut les relire depuis la page, et leurs valeurs sont remplacées par `***` dans les logs.

Un secret n’atteint que l’étape qui le demande. Transmettez-le par `env:`, et la commande le lit comme n’importe quelle autre variable d’environnement :

```yaml
      - name: Trigger a deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

`--fail` fait sortir curl avec une erreur quand le serveur répond par un code d’erreur, pour que l’étape échoue au lieu de passer sans bruit.

Les réglages qui ne sont pas secrets, comme l’adresse publique de votre site, vont dans l’onglet **Variables** de la même page. Ils se transmettent de la même façon, sous la forme `${{ vars.APP_URL }}`, et apparaissent tels quels dans les logs.

Quelques règles découlent de ce fonctionnement :

- N’affichez jamais un secret. Le masquage cherche la valeur exacte, donc une partie de cette valeur ou une copie encodée part en clair dans le log. Pour la même raison, stockez une seule valeur par secret plutôt qu’un bloc de JSON.
- Les workflows lancés par une pull request venant d’un fork ne reçoivent aucun secret, à part un `GITHUB_TOKEN` en lecture seule. Une personne extérieure ne peut pas les lire en modifiant le workflow dans sa pull request.
- Le nom d’un secret ne peut pas commencer par `GITHUB_`. Ce préfixe est réservé.

## Le GITHUB_TOKEN

Chaque job reçoit un jeton sans rien demander, sous le nom `secrets.GITHUB_TOKEN`. Il permet au job d’utiliser l’API de GitHub pour ce dépôt uniquement, et il expire à la fin du job.

Ce que le jeton a le droit de faire dépend de réglages que vous n’avez peut-être jamais regardés. Un nouveau dépôt personnel ne lui donne accès en lecture qu’au contenu et aux packages, mais un dépôt ou une organisation peut être réglé pour lui donner accès en écriture à presque tout. Ne dépendez ni de l’un ni de l’autre. Indiquez dans le workflow ce dont il a besoin :

```yaml title=".github/workflows/ci.yml" {8,9}
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  # format and test, as before
```

Dès que vous listez une permission, toutes celles que vous n’avez pas listées passent à `none`. Un job qui a besoin de plus déclare ses propres `permissions:`, qui remplacent alors la liste du workflow pour ce job. La leçon 4 donne `packages: write` au seul job qui publie une image, et à aucun autre. C’est le **moindre privilège** : si une étape est un jour compromise, le jeton qu’elle peut voler ouvre aussi peu de portes que possible.

## Entrées non fiables et injection de script

Cette étape a l’air inoffensive. Elle affiche le titre d’une pull request :

```yaml
      - run: echo "Checking ${{ github.event.pull_request.title }}"
```

GitHub remplace `${{ }}` par sa valeur *avant* que bash voie le script, et le titre est écrit par la personne qui a ouvert la pull request. Si le titre est `Fix typo $(whoami)`, bash reçoit ceci :

```bash
echo "Checking Fix typo $(whoami)"
```

Bash exécute `whoami`. Une personne malveillante ne se contenterait pas d’afficher un nom d’utilisateur : elle enverrait votre jeton ou vos secrets à un serveur à lui. Transmettez plutôt les valeurs non fiables par une variable d’environnement. Le script ne change alors jamais, et bash traite la valeur comme du texte :

```yaml
      - env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "Checking $TITLE"
```

Considérez comme non fiable tout ce qu’une personne extérieure peut écrire : titres et descriptions des issues et des pull requests, commentaires, noms de branches, messages de commit. actionlint repère la version dangereuse :

```text
.github/workflows/title.yml:13:33: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. ...
```

## pull_request et pull_request_target

| | `pull_request` | `pull_request_target` |
| --- | --- | --- |
| Le fichier de workflow et le code viennent de | Le commit de fusion de la pull request | La branche par défaut de votre dépôt |
| Secrets, pour les pull requests venant de forks | Aucun | Oui |
| `GITHUB_TOKEN`, pour les forks | Lecture seule | Peut écrire |

`pull_request_target` existe pour des tâches d’entretien comme poser des labels sur les pull requests venant de forks, qui ont besoin d’un jeton capable d’écrire. Il devient dangereux dès qu’il récupère le code de la pull request et l’exécute, même seulement pour installer les dépendances. Le code de cette personne extérieure s’exécute alors avec vos secrets et un jeton capable d’écrire. Les attaques de ce genre sont appelées *pwn requests*. Depuis la version 7, `actions/checkout` refuse de récupérer la pull request d’un fork avec ce déclencheur, sauf si vous indiquez `allow-unsafe-pr-checkout: true`. Utilisez `pull_request` pour tout ce qui construit ou teste du code.

## Épingler les actions que vous utilisez

`uses: actions/checkout@v7` suit un tag, et un tag peut être déplacé. Si quelqu’un prend le contrôle du dépôt d’une action, il peut faire pointer le tag vers du nouveau code, et votre prochaine exécution le lance avec vos secrets. Un commit ne peut pas être modifié, donc épingler son SHA complet ferme cette porte :

```yaml
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Git vous indique vers quel commit pointe un tag :

```console
$ git ls-remote https://github.com/actions/checkout refs/tags/v7.0.1
3d3c42e5aac5ba805825da76410c181273ba90b1	refs/tags/v7.0.1
```

Le commentaire garde la version lisible pour les humains, et [Dependabot](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/keeping-your-actions-up-to-date-with-dependabot) peut proposer des mises à jour pour les actions épinglées. Ce cours écrit des tags pour garder les exemples courts. Dans vos propres dépôts, épinglez chaque action, et surtout celles des petits éditeurs.

> [!NOTE]
> GitHub propose aussi des [fichiers de verrouillage des dépendances de workflow](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles), qui notent le commit exact de chaque action utilisée par vos workflows, y compris les actions que ces actions utilisent à leur tour.

## À vous de jouer

1. Ajoutez `permissions: contents: read` à votre workflow de CI et poussez. Les jobs passent-ils toujours ? Pourquoi ?
2. Créez la variable `APP_URL` avec la valeur `https://example.com`. Dans un workflow que vous lancez avec `workflow_dispatch`, transmettez-la à une étape par `env:` et lancez `curl --fail --silent --show-error "$APP_URL"`.
3. Mettez l’étape `echo` dangereuse dans un workflow et lancez actionlint. Corrigez-la avec `env:` et relancez actionlint.

Ensuite : [publier une image](04-publishing-an-image.md).

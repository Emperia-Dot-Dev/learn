---
translationOf: f6559f4b1b24
title: Ce qu’est la CI/CD
description: Pourquoi les équipes automatisent leurs vérifications, comment un workflow est construit, et comment lancer votre premier workflow.
---

# Ce qu’est la CI/CD

L’**intégration continue** (CI) consiste à fusionner souvent de petites modifications et à vérifier chacune d’elles automatiquement. Une modification qui casse le build est repérée en quelques minutes, pendant que la personne qui l’a faite s’en souvient encore, et non une semaine plus tard sur la machine de quelqu’un d’autre.

La **livraison continue** (CD) va un cran plus loin : chaque modification qui passe les vérifications est empaquetée et prête à être livrée, si bien que la livraison devient une petite étape de routine. Le **déploiement continu** supprime aussi cette dernière étape : chaque modification qui passe les vérifications est mise en production d’elle-même.

Les deux reposent sur la même idée. Une machine fait le travail répétitif, toujours de la même façon, et les humains examinent le résultat.

## Les parties d’un workflow

GitHub Actions lit les fichiers de **workflow** du dossier `.github/workflows/` de votre dépôt. Chacun est un fichier YAML composé de trois parties principales :

| Clé | Ce qu’elle indique |
| --- | --- |
| `on` | Les **événements** qui lancent le workflow : un push, une pull request, une planification, un bouton |
| `jobs` | Le travail à faire. Les jobs s’exécutent en même temps, sauf indication contraire |
| `steps` | Les commandes d’un job, exécutées dans l’ordre |

Chaque job reçoit son propre **runner**, une machine virtuelle toute neuve que GitHub démarre pour ce job et jette ensuite. Rien ne reste d’une exécution précédente, et c’est pour cela qu’on peut se fier aux résultats. Cela veut aussi dire que deux jobs ne partagent aucun fichier, sauf si vous les transmettez de l’un à l’autre.

Une étape fait l’une de ces deux choses :

- `run:` exécute des commandes shell sur le runner, comme vous le feriez dans un terminal.
- `uses:` exécute une **action**, un morceau d’automatisation réutilisable que quelqu’un a publié. `actions/checkout`, par exemple, copie votre dépôt sur le runner.

## Votre premier workflow

Créez ce fichier dans votre dépôt, faites un commit et poussez-le :

```yaml title=".github/workflows/hello.yml"
name: Hello

on:
  push:
  workflow_dispatch:

jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: List the files
        run: ls -la

      - name: Say hello
        run: |
          echo "Hello, $GITHUB_ACTOR."
          echo "This run was started by a $GITHUB_EVENT_NAME event on $GITHUB_REF_NAME."
```

Morceau par morceau :

- `on: push` lance le workflow à chaque push, sur n’importe quelle branche ou n’importe quel tag. `workflow_dispatch` ajoute un bouton **Run workflow**, pour que vous puissiez aussi le lancer à la main.
- `greet` est l’identifiant du job. C’est vous qui le choisissez, et c’est par lui que les autres parties du fichier désignent le job.
- `runs-on: ubuntu-latest` demande un runner Linux hébergé par GitHub. De temps en temps, GitHub fait passer `latest` à une version plus récente d’Ubuntu ; indiquez une version précise, comme `ubuntu-24.04`, quand vous avez besoin qu’elle ne change pas.
- `actions/checkout@v7` est une action et sa version. `@v7` désigne la dernière publication de la version 7. Sans cette étape, le dossier de travail du runner est vide.
- `name:` donne un nom à une étape dans les logs. Les étapes qui n’en ont pas sont désignées par leur commande.
- Le `|` après `run:` ouvre un script de plusieurs lignes. `GITHUB_ACTOR`, `GITHUB_EVENT_NAME` et `GITHUB_REF_NAME` sont des variables d’environnement que GitHub définit dans chaque job.

Chaque `run:` est exécuté par bash avec `-e`, donc l’étape s’arrête à la première commande qui échoue. Une étape en échec fait échouer son job, et les étapes restantes sont sautées.

## Où voir le résultat

Ouvrez l’onglet **Actions** de votre dépôt. Votre push a créé une **exécution** du workflow *Hello*. Cliquez dessus pour voir ses jobs, cliquez sur le job `greet` pour voir ses étapes, et cliquez sur une étape pour déplier son log.

De retour sur la page principale du dépôt, une petite icône apparaît à côté du dernier commit : une coche quand tous les jobs ont réussi, une croix quand l’un d’eux a échoué. Quand un job échoue, ouvrez-le et cherchez l’étape marquée d’une croix : son log se termine par l’erreur.

Si vous utilisez la [GitHub CLI](https://cli.github.com/), la même liste n’est qu’à une commande de votre terminal :

```bash
gh run list --limit 5
```

## Vérifier un workflow avant de le pousser

Une erreur dans un fichier de workflow n’apparaît qu’après le push, sous la forme d’une exécution en échec. **actionlint** trouve la plupart de ces erreurs sur votre propre machine. Lancez-le depuis son image officielle, à la racine de votre dépôt :

```bash
docker run --rm --volume "$PWD:/repo" --workdir /repo rhysd/actionlint:latest -color
```

S’il n’affiche rien, il n’y a aucun problème. Écrivez `step:` au lieu de `steps:`, et il vous dit exactement où se trouve l’erreur :

```text
.github/workflows/hello.yml:8:3: "steps" section is missing in job "greet" [syntax-check]
  |
8 |   greet:
  |   ^~~~~~
.github/workflows/hello.yml:10:5: unexpected key "step" for "job" section. expected one of "concurrency", "container", ... [syntax-check]
```

## À vous de jouer

1. Ajoutez à l’étape `Say hello` une ligne qui affiche le commit avec `$GITHUB_SHA`. Poussez, et trouvez la ligne dans le log.
2. Ajoutez avant `Say hello` une étape qui lance `exit 1`. Que deviennent les étapes suivantes, et qu’affiche le commit ?
3. Supprimez l’étape `actions/checkout` et poussez de nouveau. Qu’affiche `ls -la` maintenant, et pourquoi ?

Ensuite : [tester chaque push et chaque pull request](02-testing-every-change.md).

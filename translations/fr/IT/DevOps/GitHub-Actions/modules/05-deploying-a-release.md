---
translationOf: 48cbafc40b86
title: Déployer une version
description: Gardez une trace de chaque exécution, ne lancez jamais deux déploiements à la fois, et placez une approbation humaine devant la production.
---

# Déployer une version

Une image publiée n’est pas encore une application qui tourne. Dans cette dernière leçon, pousser un tag de version déploie l’image en production, un déploiement à la fois et seulement après que quelqu’un l’a approuvé. Mais d’abord, assurez-vous que chaque exécution laisse des traces que vous pouvez examiner.

## Conserver les rapports de test

Les fichiers d’un runner disparaissent avec lui. Un **artefact** est un fichier qu’un job enregistre dans l’exécution, pour que vous puissiez le télécharger depuis la page récapitulative de l’exécution. Remplacez l’étape `npm test` du job de test par ces deux étapes :

```yaml title=".github/workflows/ci.yml"
      - name: Run the tests
        run: |
          node --test \
            --test-reporter=spec --test-reporter-destination=stdout \
            --test-reporter=junit --test-reporter-destination=junit.xml
      - name: Keep the test report
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v7
        with:
          name: test-report-node-${{ matrix.node-version }}
          path: junit.xml
          retention-days: 14
```

Le premier reporter affiche les résultats dans le log comme avant, et le second écrit un fichier XML au format JUnit, que beaucoup d’outils savent lire. Les noms d’artefacts doivent être uniques dans une exécution, donc chaque job de la matrice ajoute sa version de Node.js au nom. GitHub conserve les artefacts pendant 90 jours, sauf si vous demandez moins.

Normalement, une étape ne s’exécute que si toutes les étapes précédentes ont réussi. Le rapport compte surtout quand un test a échoué, donc `!cancelled()` l’envoie dans tous les cas, sauf quand l’exécution est annulée.

## Une exécution à la fois

Poussez deux fois de suite rapidement, et deux exécutions démarrent côte à côte. Sur une pull request, l’exécution la plus ancienne ne sert à rien, puisque son commit est déjà dépassé. Deux déploiements à la fois, c’est pire : ils font la course, et le plus ancien risque de finir en dernier. Ajoutez ceci au premier niveau de `ci.yml`, à côté de `permissions:` :

```yaml title=".github/workflows/ci.yml"
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

Les exécutions d’un même **groupe** ne tournent jamais en même temps. Ici, le groupe combine le nom du workflow et la ref, donc chaque pull request, chaque branche et chaque tag a le sien. Une nouvelle exécution attend que celle en cours soit terminée, et si une troisième arrive entre-temps, celle qui attendait est annulée, puisque seule la plus récente vaut la peine d’être lancée. Sur les pull requests, `cancel-in-progress` arrête tout de suite l’exécution en cours. Sur `main`, il reste à `false`, pour qu’aucune exécution ne soit interrompue en pleine publication d’une image.

## Environnements et approbations

Un **environnement** est une cible de déploiement nommée, qui a ses propres règles. Dans **Settings > Environments > New environment**, créez-en un appelé `production`, puis :

- Sous **Required reviewers**, ajoutez-vous, ou ajoutez les personnes qui peuvent approuver un déploiement. Une seule approbation suffit.
- Sous **Deployment branches and tags**, choisissez **Selected branches and tags** et ajoutez une règle de tag pour `v*`, pour que rien d’autre ne puisse déployer ici.
- Sous **Environment secrets**, ajoutez `DEPLOY_HOOK_URL`, et supprimez-le des secrets du dépôt si vous l’y avez créé à la leçon 3. Seuls les jobs qui utilisent l’environnement peuvent le lire, et seulement une fois que ses règles sont respectées.

> [!NOTE]
> Avec les offres Free, Pro et Team de GitHub, les relecteurs obligatoires ne sont disponibles que pour les dépôts publics.

## Le job de déploiement

Ajoutez ce job après `image` :

```yaml title=".github/workflows/ci.yml"
  deploy:
    needs: image
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    environment: production
    concurrency: production
    steps:
      - name: Trigger the deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

- Le `if:` ne le laisse s’exécuter que pour les tags qui commencent par `v`. Un push sur `main` publie une image, mais ne déploie rien.
- `environment: production` applique les règles de l’environnement. Le job attend qu’un relecteur ouvre l’exécution, clique sur **Review deployments** puis sur **Approve and deploy**. Les secrets de l’environnement n’arrivent au job qu’après cela.
- `concurrency: production` met tous les déploiements dans un même groupe, quel que soit le tag, pour que deux d’entre eux ne se chevauchent jamais.
- Beaucoup d’hébergeurs vous donnent un *deploy hook* secret : une URL qui leur fait télécharger l’image la plus récente et redémarrer l’application. Si vous n’avez encore nulle part où déployer, remplacez la commande par `echo "Deploying $GITHUB_REF_NAME"` le temps de vous entraîner.

## Livrer une version

```bash
git tag v1.0.0
git push origin v1.0.0
```

L’exécution teste le commit qui porte le tag, publie l’image sous les noms `1.0.0` et `latest`, puis s’arrête au job de déploiement jusqu’à ce que quelqu’un l’approuve. La page **Deployments** du dépôt liste chaque déploiement : vous voyez toujours quelle version est partie, et quand.

Vous pouvez [télécharger le workflow complet](../ci.yml) construit dans ce cours, et le comparer au vôtre.

## À vous de jouer

1. Ouvrez une pull request et poussez-y deux fois en quelques secondes. Que devient la première exécution ?
2. Poussez le tag `v1.0.0` et approuvez le déploiement. Quels tags l’image a-t-elle maintenant ?
3. Poussez un tag nommé `test-1`. Le workflow s’exécute-t-il seulement, et pourquoi ?

Ensuite : [le quiz final](../quizzes/final-quiz.md).

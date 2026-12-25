---
translationOf: e59281fa6826
title: Pour aller plus loin
---

# Pour aller plus loin

## Documentation officielle

- [Documentation de GitHub Actions](https://docs.github.com/actions) : la référence pour tout ce que contient ce cours.
- [Syntaxe des workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) : toutes les clés qu’accepte un fichier de workflow.
- [Événements qui déclenchent les workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) : chaque événement, avec les valeurs de `GITHUB_SHA` et `GITHUB_REF` qu’il définit.
- [Contextes](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts) : ce que vous pouvez lire dans `${{ }}`, et à quel endroit.
- [Utiliser le Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) : publier, télécharger et partager des images sur `ghcr.io`.
- [Gérer les environnements](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) : relecteurs, délais d’attente et règles de déploiement.

## Sécurité

- [Référence pour une utilisation sûre](https://docs.github.com/en/actions/reference/security/secure-use) : la liste des bonnes pratiques pour les workflows, par GitHub lui-même.
- [Utiliser pull_request_target en toute sécurité](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target) : quand ce déclencheur est sûr, et comment les choses tournent mal.
- [Se protéger des pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) et [les entrées non fiables](https://securitylab.github.com/resources/github-actions-untrusted-input/) : deux articles du GitHub Security Lab, qui expliquent de vraies attaques.
- [Fichiers de verrouillage des dépendances de workflow](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles) : épingler chaque action, y compris celles qu’utilisent vos actions.

## Outils

- [actionlint](https://github.com/rhysd/actionlint) : vérifie les fichiers de workflow, les expressions et les scripts intégrés avant que vous poussiez.
- [docker/build-push-action](https://github.com/docker/build-push-action) et [docker/metadata-action](https://github.com/docker/metadata-action) : toutes les options pour construire des images, les mettre en cache et leur donner des tags.
- [Starter workflows](https://github.com/actions/starter-workflows) : les modèles que GitHub propose pour de nombreux langages, un bon point de départ pour un nouveau workflow.

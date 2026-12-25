---
translationOf: 2d3e60220211
title: Vérifiez vos acquis
description: Cinq questions sur le cycle de travail, les plans et l’état.
---

## Lancer deux fois

Vous lancez `terraform apply`, puis vous le relancez sans changer le code. Que se passe-t-il la deuxième fois ?

- [ ] Terraform crée une deuxième copie de chaque ressource
- [ ] La commande échoue, parce que les ressources existent déjà
- [x] Terraform indique qu’il n’y a aucune modification

Explanation: Terraform est déclaratif. Il compare le code avec ce qui existe et n’agit que sur la différence, donc une deuxième exécution n’a rien à faire. Échouer parce que quelque chose existe déjà, c’est ce que fait un script impératif, comme une commande `docker run`.

## Lire un plan

Un plan contient ces lignes. Qu’arrivera-t-il au conteneur ?

```text
-/+ resource "docker_container" "web" {
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

- [ ] Il est modifié sur place, sans interruption
- [x] Il est détruit, et un nouveau est créé
- [ ] Seul son port change, et il garde son ID

Explanation: `-/+` signifie détruire, puis créer un remplaçant. Le `~` de la ligne intérieure ne fait que marquer la valeur qui a changé, et `# forces replacement` indique que cette modification ne peut pas être faite sur le conteneur en marche.

## Les références

Le conteneur est écrit avec `image = docker_image.nginx.image_id`. Que fait cette référence ?

- [x] Elle transmet l’ID de l’image au conteneur
- [x] Elle fait créer l’image par Terraform avant le conteneur
- [ ] Rien en ce qui concerne l’ordre, tant que vous n’ajoutez pas `depends_on`

Explanation: Une référence est aussi une dépendance. Terraform déduit l’ordre des références, donc `depends_on` n’est nécessaire que pour un lien qu’aucune référence ne montre.

## Ce qui va dans Git

Lesquels de ces fichiers ont leur place dans le contrôle de version ?

- [x] `main.tf`
- [x] `.terraform.lock.hcl`
- [ ] `terraform.tfstate`
- [ ] Le dossier `.terraform`

Explanation: Le code et le fichier de verrouillage sont partagés, pour que tout le monde obtienne les mêmes versions des providers. L’état peut contenir des mots de passe en clair, et une copie dans Git n’est plus à jour dès que quelqu’un fait un apply. `.terraform` n’est qu’un cache de téléchargement que `terraform init` recrée.

## Les modifications faites à la main

Quelqu’un supprime le conteneur avec `docker rm --force tf-web`. Que propose le prochain `terraform plan` ?

- [ ] Rien, parce que l’état liste toujours le conteneur
- [x] Recréer le conteneur
- [ ] Retirer le conteneur de l’état, et ne pas le recréer

Explanation: Avant de faire le plan, Terraform rafraîchit l’état : il interroge le provider sur chaque objet qui s’y trouve, et constate que le conteneur manque. Son travail est de faire correspondre le monde réel au code, donc il prévoit de le recréer.

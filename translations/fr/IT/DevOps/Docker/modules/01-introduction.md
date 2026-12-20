---
translationOf: 35ca02ebd355
title: Introduction aux conteneurs
description: Ce qu’est un conteneur, ce qu’il n’est pas, et comment lancer votre premier.
---

# Introduction aux conteneurs

Un **conteneur** est un processus ordinaire qui tourne sur votre ordinateur, à une différence près : le système d’exploitation lui montre une vue privée du monde. Il a ses propres fichiers, son propre réseau et sa propre liste de processus, et il ne voit pas les vôtres.

## Un conteneur n’est pas une machine virtuelle

Les deux isolent des logiciels, mais à des niveaux différents. Une machine virtuelle émule du matériel et démarre un système d’exploitation complet. Un conteneur partage le noyau qui tourne déjà.

| | Conteneur | Machine virtuelle |
| --- | --- | --- |
| Isole | Un processus | Un ordinateur entier |
| Noyau | Partagé avec l’hôte | Le sien |
| Démarre en | Généralement moins d’une seconde | Quelques secondes à quelques minutes |
| Taille typique | Des mégaoctets | Des gigaoctets |

Comme le noyau est partagé, les conteneurs Linux ont besoin d’un noyau Linux. Sous macOS et Windows, Docker Desktop fait discrètement tourner une petite machine virtuelle Linux pour eux.

## Lancer votre premier conteneur

```bash
docker run hello-world
```

Docker affiche un court message. En coulisses, il s’est passé quatre choses :

```mermaid
sequenceDiagram
    participant You as Vous
    participant Daemon as Démon Docker
    participant Hub as Docker Hub
    You->>Daemon: docker run hello-world
    Daemon->>Daemon: L’image est-elle ici ? Non.
    Daemon->>Hub: Télécharger hello-world
    Hub-->>Daemon: Couches de l’image
    Daemon->>You: Démarrer le conteneur, afficher sa sortie
```

Lancez la même commande une deuxième fois. Cette fois, il n’y a pas de téléchargement, car l’image est maintenant stockée sur votre machine.

## Quelque chose de plus utile

Un serveur web est un meilleur exemple, puisqu’il continue de tourner :

```bash
docker run --detach --publish 8080:80 --name web nginx:alpine
```

Ouvrez <http://localhost:8080> : vous devriez voir la page d’accueil de nginx. Morceau par morceau :

- `--detach` lance le conteneur en arrière-plan et vous rend la main dans le terminal.
- `--publish 8080:80` relie le port 8080 de votre machine au port 80 à l’intérieur du conteneur. L’ordre est toujours **hôte:conteneur**.
- `--name web` lui donne un nom, pour que vous puissiez le désigner plus tard.
- `nginx:alpine` est l’image : le nom, puis un *tag* qui choisit une version.

Quand vous avez terminé, arrêtez-le et supprimez-le :

```bash
docker stop web
docker rm web
```

> [!NOTE]
> Les options courtes font la même chose : `docker run -d -p 8080:80 --name web nginx:alpine`. Ce cours les écrit en entier jusqu’à ce qu’elles vous soient familières.

## À vous de jouer

1. Relancez le conteneur nginx, cette fois sur le port 3000 de votre machine.
2. Lancez un *deuxième* conteneur nginx sur le port 3001, sans arrêter le premier.
3. Qu’est-ce qui doit changer entre les deux commandes, et pourquoi ?

Ensuite : [ce qu’est vraiment une image](02-images-and-containers.md).

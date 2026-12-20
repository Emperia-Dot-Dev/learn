---
translationOf: 2889e03416ab
title: Images et conteneurs
description: Le cycle de vie d’un conteneur, et l’endroit où vont ses données.
---

# Images et conteneurs

Une **image** est un paquet de fichiers en lecture seule, avec un peu de configuration : quelle commande lancer, quelles variables définir. Un **conteneur** est une instance d’une image en cours d’exécution.

Si vous avez déjà écrit du code orienté objet, cette relation vous sera familière. L’image est la classe et le conteneur est l’objet. Une même image peut servir de base à autant de conteneurs que vous voulez.

## Le cycle de vie

```mermaid
stateDiagram-v2
    [*] --> Created: docker create
    Created --> Running: docker start
    [*] --> Running: docker run
    Running --> Exited: docker stop, ou fin du processus
    Exited --> Running: docker start
    Exited --> [*]: docker rm
```

Un conteneur vit exactement aussi longtemps que son processus principal. Quand ce processus se termine, le conteneur s’arrête, mais il existe toujours sur le disque tant que vous ne le supprimez pas.

```bash
docker ps          # running containers
docker ps --all    # including the stopped ones
docker images      # images stored on this machine
```

## Regarder à l’intérieur

Trois commandes répondent à la plupart des questions sur un conteneur qui se comporte mal :

```bash
docker logs --follow web     # what is it printing?
docker exec -it web sh       # open a shell inside it
docker inspect web           # every detail, as JSON
```

`docker exec` démarre un processus *supplémentaire* dans un conteneur en cours d’exécution. Quitter ce shell n’arrête pas le conteneur.

## Les conteneurs sont jetables

Tout ce qu’un conteneur écrit va dans une fine couche qui n’appartient qu’à lui. Supprimez le conteneur, et la couche disparaît avec lui.

C’est voulu : vous pouvez toujours jeter un conteneur et en démarrer un tout neuf. Mais cela veut aussi dire qu’une base de données doit conserver ses fichiers ailleurs.

### Volumes

Un **volume** est un espace de stockage géré par Docker, qui survit à tous les conteneurs :

```bash
docker volume create pgdata
docker run --detach --name db \
  --env POSTGRES_PASSWORD=example \
  --volume pgdata:/var/lib/postgresql/data \
  postgres:17
```

Supprimez le conteneur `db`, démarrez-en un autre avec le même `--volume`, et les données sont toujours là.

### Bind mounts

Un **bind mount** (montage lié) fait apparaître un dossier de votre machine à l’intérieur du conteneur. C’est idéal pendant le développement, car les modifications sont visibles immédiatement :

```bash
docker run --rm --publish 8080:80 \
  --volume "$(pwd)/site:/usr/share/nginx/html:ro" \
  nginx:alpine
```

`:ro` met le dossier en lecture seule pour le conteneur, et `--rm` supprime le conteneur dès qu’il s’arrête.

> [!WARNING]
> `docker system prune --volumes` et `docker volume rm` effacent des données définitivement. Vérifiez ce que contient un volume avant de le supprimer.

## À vous de jouer

1. Démarrez le conteneur nginx de l’exemple sur les bind mounts avec votre propre `site/index.html`.
2. Modifiez le fichier et rechargez la page.
3. Arrêtez le conteneur, puis lancez `docker ps --all`. Pourquoi n’est-il pas dans la liste ?

---
translationOf: af0ccb572904
title: Pourquoi superviser
description: Métriques, logs et traces, comment Prometheus collecte des chiffres, et un premier Prometheus qui se surveille lui-même ainsi que votre machine.
---

# Pourquoi superviser

Un programme peut tourner et pourtant être en panne. Il peut répondre à chaque requête par une erreur, mettre dix secondes par page, ou se trouver à une heure d’un disque plein. Superviser, c’est mesurer ces choses en permanence, pour qu’un graphique ou une alerte vous prévienne avant vos utilisateurs.

## Métriques, logs et traces

Trois types de données décrivent un système en marche, et chacun répond à une question différente :

| | Métriques | Logs | Traces |
| --- | --- | --- | --- |
| Ce que c’est | Des chiffres, mesurés encore et encore | Une ligne de texte par événement | Le chemin d’une requête à travers plusieurs services |
| Elles répondent à | Combien ? À quelle vitesse ? À quel point est-ce plein ? | Que s’est-il passé exactement ici ? | Où cette requête a-t-elle passé son temps ? |
| Exemple | 37 requêtes par seconde, 2 % en échec | `payment 4812 declined: card expired` | 80 ms dans l’API, 900 ms dans la base de données |

Un compteur de requêtes prend la même place, que votre application réponde à dix requêtes par jour ou à dix mille par seconde. Les métriques coûtent donc assez peu pour être conservées pendant des mois, et sont assez rapides pour en tirer des graphiques et des alertes. Les logs et les traces sont ce que vous lisez une fois qu’une métrique vous a indiqué où regarder. Prometheus ne s’occupe que des métriques. Un bon premier ensemble de métriques est ce que le livre de Google sur le Site Reliability Engineering appelle les **quatre signaux clés** (*four golden signals*) : la **latence** (le temps que prennent les requêtes), le **trafic** (combien en arrivent), les **erreurs** (combien échouent) et la **saturation** (à quel point le CPU, la mémoire ou le disque sont pleins). La dernière leçon construit un tableau de bord avec un panneau pour chacun.

## Prometheus tire les données

Beaucoup d’outils de supervision attendent que les programmes leur envoient des données. Prometheus fait l’inverse. Chaque programme publie ses chiffres actuels sur une page HTTP, généralement `/metrics`, et Prometheus récupère cette page toutes les quelques secondes. C’est ce qu’on appelle la **collecte** (*scraping*), et chaque programme collecté est une **cible**.

Tirer les données a deux conséquences utiles. Prometheus remarque quand une cible est en panne, parce que la collecte échoue : il enregistre le résultat de chaque collecte dans une métrique appelée `up`, 1 en cas de réussite et 0 en cas d’échec. Et vous pouvez voir exactement ce que voit Prometheus, en ouvrant vous-même la même page. Seules les tâches qui se terminent en quelques secondes, comme un script de sauvegarde nocturne, ont besoin d’un autre moyen : elles poussent leurs chiffres vers un petit serveur, la Pushgateway, que Prometheus collecte à son tour.

## Lancer Prometheus

Créez pour ce cours un dossier nommé `monitoring`, avec deux fichiers dedans :

```yaml title="compose.yaml"
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

volumes:
  prometheus-data:
```

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
```

Un **job** est un groupe de cibles qui font la même chose. Le premier job est Prometheus lui-même, qui publie des métriques sur son propre travail. Sans `scrape_interval`, il collecterait une fois par minute. Prometheus n’a pas de page de connexion, donc `127.0.0.1:` publie le port sur votre propre machine uniquement, et pas sur tous les réseaux auxquels votre ordinateur est connecté. C’est tout le dossier `prometheus` qui est monté, plutôt que le seul fichier, pour que le conteneur voie vos modifications même quand votre éditeur enregistre en remplaçant le fichier.

```bash
docker compose up --detach
```

Ouvrez <http://localhost:9090/query>, tapez `up` et appuyez sur **Execute**. Il y a un résultat, `up{instance="localhost:9090", job="prometheus"}`, avec la valeur 1 : la dernière collecte a fonctionné.

## Lire une page de métriques

Regardez la page que Prometheus collecte :

```bash
curl --silent http://localhost:9090/metrics | grep prometheus_http_requests_total
```

```text
# HELP prometheus_http_requests_total Counter of HTTP requests.
# TYPE prometheus_http_requests_total counter
...
prometheus_http_requests_total{code="200",handler="/metrics"} 2
...
```

Chaque ligne contient un nom de métrique, un ensemble de **labels** entre accolades, et la valeur actuelle. Chaque combinaison distincte d’un nom et de labels est une **série temporelle** à part entière. À chaque collecte, Prometheus ajoute un échantillon, un horodatage et une valeur, à chaque série de la page.

## Ajouter un exporter

La plupart des logiciels ne publient pas ce format d’eux-mêmes : ni le noyau Linux, ni MySQL, ni nginx. Un **exporter** est un petit programme qui lit les statistiques d’autre chose et les publie sous forme de page de métriques. Le **node_exporter** du projet Prometheus le fait pour une machine Linux : CPU, mémoire, disques et réseau. Ajoutez-le à `compose.yaml`, sous `services:` et à côté de `prometheus` :

```yaml title="compose.yaml"
  node-exporter:
    image: prom/node-exporter:v1.13.1
    command:
      - --path.rootfs=/host
    pid: host
    volumes:
      - /:/host:ro
```

`pid: host` et le montage en lecture seule de `/` permettent à l’exporter de voir les processus et les systèmes de fichiers de l’hôte, et `--path.rootfs` lui indique où ils se trouvent. Il n’a pas de section `ports`, parce que seul Prometheus a besoin de le joindre. Sur Docker Desktop, l’hôte est la petite machine virtuelle Linux qui fait tourner vos conteneurs, donc les chiffres décrivent cette machine plutôt que votre Mac ou votre PC. Ajoutez ensuite un second job à la fin de `prometheus/prometheus.yml` :

```yaml title="prometheus/prometheus.yml"
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
```

L’adresse est le nom du service Compose suivi du port de l’exporter. À l’intérieur du conteneur Prometheus, `localhost` désigne Prometheus lui-même. Prometheus lit sa configuration au démarrage : démarrez donc l’exporter et redémarrez Prometheus. Ses données sont dans le volume, donc rien n’est perdu :

```bash
docker compose up --detach
docker compose restart prometheus
```

Ouvrez <http://localhost:9090/targets>, la page **Target health** du menu **Status**. Les deux jobs doivent être **UP**. Interrogez de nouveau `up` : il y a maintenant deux séries, que distinguent les labels `job` et `instance` que Prometheus ajoute à tout ce qu’il collecte.

## À vous de jouer

1. Interrogez `node_memory_MemAvailable_bytes`. Combien de gigaoctets de mémoire sont libres sur votre machine ?
2. Remplacez la cible du job node par `localhost:9100` et redémarrez Prometheus. Que dit la page Target health, et pourquoi ? Remettez ensuite l’ancienne valeur.
3. Lancez `docker compose stop node-exporter`, attendez une demi-minute et interrogez `up`. Qu’est-ce qui a changé ? Redémarrez l’exporter avec `docker compose start node-exporter`.

Ensuite : [instrumenter votre propre application](02-instrumenting-an-application.md).

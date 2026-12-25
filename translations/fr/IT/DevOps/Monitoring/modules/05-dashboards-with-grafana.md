---
translationOf: d47c46b765f4
title: Des tableaux de bord avec Grafana
description: Ajoutez Grafana à l’ensemble, et provisionnez à partir de fichiers sa source de données et un tableau de bord des quatre signaux clés.
---

# Des tableaux de bord avec Grafana

La page de requête de Prometheus est bien pratique pour explorer. Pour les graphiques qu’une équipe regarde tous les jours, utilisez **Grafana**. Il dessine les résultats PromQL sous forme de panneaux, les dispose sur des tableaux de bord, et peut afficher à côté de Prometheus des données venant de nombreuses autres sources. Vous pourriez configurer Grafana en cliquant dans ses réglages. Cette leçon le fait plutôt avec des fichiers, ce qu’on appelle le **provisionnement** : la configuration vit dans Git à côté de `compose.yaml`, et un Grafana tout neuf démarre prêt à l’emploi.

## Ajouter Grafana

Ajoutez le service à `compose.yaml`, et `grafana-data:` sous `volumes:` à la fin du fichier, sous `prometheus-data:` :

```yaml title="compose.yaml"
  grafana:
    image: grafana/grafana:13.4.1
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards:ro
      - grafana-data:/var/lib/grafana
```

Grafana lit les fichiers de ses dossiers `provisioning` au démarrage, et surveille les modifications des fichiers de tableaux de bord pendant qu’il tourne. Le volume `grafana-data` contient la base de données propre à Grafana, avec les utilisateurs et les réglages.

## La source de données

```yaml title="grafana/datasources/prometheus.yml"
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    uid: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

`access: proxy` signifie que c’est le serveur Grafana qui envoie les requêtes, et non votre navigateur. C’est pour cela que l’URL utilise le nom du service : Grafana tourne dans son propre conteneur, où `localhost:9090` désignerait Grafana lui-même. Le `uid` fixe permet aux tableaux de bord de faire référence à cette source de données.

## Un tableau de bord

Grafana charge les tableaux de bord depuis un dossier décrit par un petit fichier de provider. Les deux vont dans `grafana/dashboards` :

```yaml title="grafana/dashboards/dashboards.yml"
apiVersion: 1

providers:
  - name: files
    folder: Demo
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards
```

Un tableau de bord est un fichier JSON. Celui-ci a un panneau pour chacun des quatre signaux clés de la première leçon, avec les requêtes de la leçon sur PromQL :

```json title="grafana/dashboards/demo-app.json"
{
  "uid": "demo-app",
  "title": "Demo app",
  "schemaVersion": 42,
  "time": { "from": "now-30m", "to": "now" },
  "refresh": "30s",
  "panels": [
    {
      "title": "Traffic: requests per second", "type": "timeseries",
      "gridPos": { "x": 0, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "targets": [{ "expr": "sum by (code) (rate(http_requests_total[5m]))", "legendFormat": "{{code}}" }]
    },
    {
      "title": "Errors: share of failed requests", "type": "timeseries",
      "gridPos": { "x": 12, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit" } },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))", "legendFormat": "errors" }]
    },
    {
      "title": "Latency: 95th percentile", "type": "timeseries",
      "gridPos": { "x": 0, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "s" } },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))", "legendFormat": "p95" }]
    },
    {
      "title": "Saturation: CPU in use", "type": "timeseries",
      "gridPos": { "x": 12, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit", "max": 1 } },
      "targets": [{ "expr": "1 - avg(rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))", "legendFormat": "CPU" }]
    }
  ]
}
```

Chaque panneau a un type, une place sur une grille de 24 colonnes de large, la source de données et ses requêtes PromQL. `unit` indique à Grafana comment afficher les chiffres : 0,1 apparaît ainsi sous la forme 10 %, et 0,47 sous la forme 470 ms. `{{code}}` nomme chaque courbe d’après son label `code`. Les guillemets à l’intérieur d’une requête sont échappés sous la forme `\"`, parce que la requête est une chaîne JSON.

## L’ouvrir

```bash
docker compose up --detach
```

Ouvrez <http://localhost:3000> et connectez-vous en tant qu’`admin` avec le mot de passe `admin`. Grafana vous demande de choisir un nouveau mot de passe : faites-le, même sur votre propre machine. Sous **Dashboards**, le dossier **Demo** contient le tableau de bord **Demo app**, et **Connections > Data sources** liste Prometheus.

> [!WARNING]
> N’exposez jamais un Grafana qui a encore le mot de passe par défaut. Sur un serveur, définissez le premier mot de passe avec la variable `GF_SECURITY_ADMIN_PASSWORD__FILE` et un fichier qui n’est pas dans Git, comme vous l’avez fait pour l’URL de Slack.

Grafana ne vous laisse pas enregistrer les modifications d’un tableau de bord provisionné par-dessus son fichier. Modifiez le tableau de bord dans le navigateur si vous le souhaitez, puis utilisez **Export** en haut du tableau de bord pour copier son JSON dans `demo-app.json`. Le fichier dans Git reste la référence.

## À vous de jouer

1. Arrêtez la boucle de requêtes et regardez le panneau du trafic. Combien de temps met-il à arriver à zéro, et pourquoi ne tombe-t-il pas d’un coup ?
2. Ajoutez un cinquième panneau avec la mémoire libre de votre machine, `node_memory_MemAvailable_bytes`, avec l’unité `bytes`. Grafana prend en compte le fichier modifié en moins d’une minute.
3. Lancez `docker compose down --volumes`, puis `docker compose up --detach`. Que reste-t-il dans Grafana, et qu’est-ce qui a disparu ?

Vous avez terminé les leçons. Vérifiez ce que vous avez retenu avec le [quiz final](../quizzes/final-quiz.md), puis découvrez la suite dans [Pour aller plus loin](../resources.md).

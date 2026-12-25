---
translationOf: 582e144dff81
title: Instrumenter une application
description: Ajoutez un compteur et un histogramme à une petite application Node.js, publiez-les, et gardez le nombre de séries sous contrôle.
---

# Instrumenter une application

Un exporter peut vous dire que le CPU est occupé. Seul votre propre code sait combien de commandes il a prises, ou combien de temps la page de paiement a mis à répondre. Ajouter des mesures à votre code, c’est l’**instrumenter**. Chaque langage populaire dispose d’une bibliothèque cliente Prometheus qui garde les chiffres en mémoire et sert la page `/metrics` pour vous.

## Une petite application à surveiller

L’application se trouve dans un dossier `app` à côté de `compose.yaml` et a besoin d’une seule bibliothèque, `prom-client`. Lancez ces commandes dans le dossier `monitoring` : elles créent `app`, et laissent un conteneur Node.js y écrire un `package.json` et un `package-lock.json`. `--user` fait de vous le propriétaire des fichiers, plutôt que root.

```bash
mkdir app
docker run --rm --user "$(id -u):$(id -g)" --volume "$PWD/app:/app" --workdir /app node:24-alpine npm install --package-lock-only --save-exact prom-client@15.1.3
```

Ajoutez ensuite le code et un Dockerfile :

```js title="app/server.js"
const { createServer } = require("node:http");
const client = require("prom-client");

client.collectDefaultMetrics(); // memory, CPU and event loop of this process
const requests = new client.Counter({
  name: "http_requests_total",
  help: "HTTP requests answered, by status code",
  labelNames: ["code"],
});
const duration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Time taken to answer HTTP requests",
  buckets: [0.05, 0.1, 0.25, 0.5, 1],
});

createServer(async (request, response) => {
  if (request.url === "/metrics") {
    response.setHeader("Content-Type", client.register.contentType);
    return response.end(await client.register.metrics());
  }
  const stop = duration.startTimer();
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 500)); // "work"
  const code = Math.random() < 0.1 ? 500 : 200; // one request in ten fails
  response.writeHead(code).end(`${code}\n`);
  requests.inc({ code });
  stop();
}).listen(8080, () => console.log("Listening on port 8080"));
```

```dockerfile title="app/Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
```

Chaque requête prend jusqu’à une demi-seconde, et une sur dix échoue, ce qui vous donne quelque chose à surveiller. L’application publie trois types de métriques :

- `http_requests_total` est un **compteur** : un nombre qui ne fait qu’augmenter, et repart de 0 quand le programme redémarre. Les noms des compteurs se terminent par `_total`, et le label `code` tient un décompte par code de statut. Un décompte depuis le démarrage peut sembler moins utile que « des requêtes par seconde », mais il ne perd rien quand une collecte échoue. C’est Prometheus qui calcule le taux au moment de la requête.
- `http_request_duration_seconds` est un **histogramme**. Il range chaque durée dans des **buckets**, ici de 50 millisecondes à une seconde, pour que vous puissiez demander plus tard à quel point les requêtes les plus lentes ont été lentes. Son nom se termine par son unité, en secondes plutôt qu’en millisecondes, comme doivent le faire les noms dans Prometheus.
- `collectDefaultMetrics()` ajoute des métriques sur le processus lui-même. Plusieurs d’entre elles, comme la mémoire utilisée, sont des **jauges** : des valeurs qui montent et qui descendent.

## L’ajouter à l’ensemble

Ajoutez le service à `compose.yaml`, et un troisième job à `prometheus/prometheus.yml` :

```yaml title="compose.yaml"
  app:
    build: ./app
    ports:
      - "127.0.0.1:8080:8080"
```

```yaml title="prometheus/prometheus.yml"
  - job_name: app
    static_configs:
      - targets: ["app:8080"]
        labels:
          env: dev
```

`labels` ajoute `env="dev"` à chaque série de cette cible, ce qui aide à distinguer les environnements. Construisez et démarrez l’application avec `docker compose up --detach --build`, et lancez `docker compose restart prometheus`. Ouvrez ensuite un deuxième terminal et envoyez des requêtes en boucle. Laissez cette boucle tourner pendant les leçons suivantes, et arrêtez-la avec Ctrl+C quand vous avez terminé :

```bash
while true; do curl --silent --output /dev/null http://localhost:8080/; done
```

Au bout d’une minute, regardez le compteur sur la page de métriques de l’application. L’histogramme s’y trouve aussi, sous forme de plusieurs séries dont les noms se terminent par `_bucket`, `_sum` et `_count`, et la leçon suivante montre comment les lire.

```bash
curl --silent http://localhost:8080/metrics | grep ^http_requests_total
```

```text
http_requests_total{code="200"} 234
http_requests_total{code="500"} 32
```

## Labels et cardinalité

Chaque combinaison de valeurs de labels est une série temporelle distincte, qui occupe sa propre mémoire et son propre espace disque dans Prometheus. Un label pour le code de statut ne pose pas de problème, parce qu’il n’existe que quelques codes. Un label contenant l’URL demandée, si : chaque robot qui essaierait une adresse au hasard créerait une nouvelle série, et Prometheus se remplirait petit à petit.

> [!CAUTION]
> Ne mettez jamais d’identifiants d’utilisateurs, d’adresses e-mail, d’URL complètes ou d’autres valeurs sans limite dans des labels. Cette **explosion de cardinalité** est la façon la plus courante de surcharger Prometheus. Gardez ces détails dans les logs.

## À vous de jouer

1. Interrogez `process_resident_memory_bytes` dans Prometheus. Combien de séries y a-t-il, et quel label les distingue ?
2. Ajoutez une jauge nommée `http_requests_in_progress`. Appelez son `inc()` quand une requête commence et son `dec()` quand elle se termine, reconstruisez l’application, et trouvez la jauge sur la page de requête.
3. Vous voulez compter les requêtes par page. Pourquoi `request.url` est-il une mauvaise valeur pour un label `route`, et que pourriez-vous utiliser à la place ?

Quand vous avez terminé, vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).

Ensuite : [interroger vos métriques avec PromQL](03-querying-with-promql.md).

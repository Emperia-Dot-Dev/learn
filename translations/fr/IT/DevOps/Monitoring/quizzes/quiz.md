---
translationOf: 8cd80ab92f3a
title: Vérifiez vos acquis
description: Cinq questions sur les métriques, la collecte, les types de métriques et les labels.
---

## Métriques ou logs

Vous voulez une alerte quand plus de 2 % des paiements échouent. Que doit enregistrer le service de paiement ?

- [x] Un compteur de paiements, avec un label pour le résultat
- [ ] Une ligne de log pour chaque paiement en échec, avec l’identifiant du client
- [ ] Une trace de chaque paiement

Explanation: « Combien, et combien en échec ? » est une question pour les métriques. Un compteur coûte la même chose quel que soit le nombre de paiements, et Prometheus peut le comparer à un seuil toutes les quelques secondes. Les lignes de log sont utiles pour découvrir *pourquoi* un paiement a échoué, mais les compter oblige à stocker et à fouiller du texte qui grossit à chaque paiement.

## Une cible tombe en panne

Une cible cesse de répondre. Qu’enregistre Prometheus ?

- [ ] Rien : c’est à la cible de signaler elle-même le problème
- [x] La valeur 0 dans la série `up` de cette cible
- [ ] Les dernières valeurs des métriques de la cible, jusqu’à son retour

Explanation: Prometheus tire les données, donc il remarque lui-même l’échec de la collecte et enregistre le résultat dans `up`. Les autres séries de la cible sont marquées comme périmées et disparaissent des requêtes, au lieu d’afficher d’anciennes valeurs comme si elles étaient actuelles.

## Collecter un autre conteneur

Dans `prometheus/prometheus.yml`, quelle cible permet à Prometheus de collecter le service `node-exporter` du même fichier Compose ?

- [ ] `localhost:9100`
- [x] `node-exporter:9100`
- [ ] `http://localhost:9100/metrics`

Explanation: À l’intérieur du conteneur Prometheus, `localhost` désigne Prometheus lui-même. Sur le réseau de Compose, chaque nom de service est un nom d’hôte, donc la cible est le nom du service suivi du port. Une cible n’a ni `http://` ni chemin : `/metrics` est la valeur par défaut.

## Compteur ou jauge

Lesquelles de ces valeurs doivent être des compteurs ?

- [x] Le nombre de requêtes traitées depuis le démarrage du programme
- [x] Le nombre d’octets envoyés
- [ ] La mémoire utilisée
- [ ] Le nombre de requêtes en cours de traitement

Explanation: Un compteur ne fait qu’augmenter, donc il convient aux choses qui se produisent. La mémoire utilisée et les requêtes en cours redescendent aussi, ce qui en fait des jauges, même si la dernière concerne des requêtes.

## Les labels

Quels labels sur `http_requests_total` pourraient faire exploser le nombre de séries ?

- [x] `user_id`
- [x] `url`, avec le chemin et la query string tels qu’ils ont été demandés
- [ ] `code`, le code de statut HTTP
- [ ] `method`, comme `GET` ou `POST`

Explanation: Chaque combinaison distincte de valeurs de labels est une série à part. Les codes de statut et les méthodes n’ont qu’une poignée de valeurs. Les identifiants d’utilisateurs et les URL brutes n’ont pas de limite, puisque chaque utilisateur, ou chaque robot qui essaie une nouvelle adresse, ajoute une série. Ce genre de détail a sa place dans les logs.

---
translationOf: a071cc7a80e8
title: Quiz final
description: Mises à jour, Services, configuration, Secrets, sondes et ressources. Terminez d’abord les leçons.
---

## L’ancien ReplicaSet

Après une mise à jour progressive, `kubectl get replicasets` liste toujours l’ancien ReplicaSet, avec 0 Pod. Pourquoi Kubernetes le garde-t-il ?

- [ ] C’est un reste que vous devriez supprimer à la main
- [x] Il contient la version précédente, si bien qu’un retour en arrière n’a qu’à augmenter de nouveau son nombre de Pods
- [ ] Il répond encore aux requêtes des clients qui utilisent l’ancienne version

Explanation: Un ReplicaSet avec 0 Pod ne fait rien tourner et ne sert personne. Il est conservé pour que `kubectl rollout undo` puisse rétablir le template précédent en quelques secondes.

## Les ports d’un Service

Les conteneurs écoutent sur le port 3000. Les autres Pods doivent joindre le Service sur le port 80. Quelle section `ports` est correcte ?

- [ ] Port du Service 3000, port du conteneur 80

  ```yaml
  ports:
    - port: 3000
      targetPort: 80
  ```

- [x] Port du Service 80, port du conteneur 3000

  ```yaml
  ports:
    - port: 80
      targetPort: 3000
  ```

Explanation: `port` est le port sur lequel le Service écoute, et `targetPort` celui sur lequel écoutent les conteneurs. Avec la première version, les clients devraient utiliser le port 3000, et le Service transmettrait vers un port où rien ne répond.

## D’un namespace à l’autre

Un Pod du namespace `default` a besoin du Service `api` du namespace `shop`, sur le port 80. Quelles adresses fonctionnent ?

- [x] `http://api.shop`
- [x] `http://api.shop.svc.cluster.local`
- [ ] `http://api`
- [ ] `http://localhost`

Explanation: Le nom court `api` est cherché dans le namespace du Pod lui-même, `default`, où ce Service n’existe pas. En ajoutant le namespace, ou en utilisant le nom complet, on le trouve. `localhost` désigne toujours le Pod lui-même.

## Une ConfigMap modifiée

Un Deployment lit `WHOAMI_NAME` dans une ConfigMap. Vous changez la valeur dans la ConfigMap et l’appliquez, mais l’application affiche toujours l’ancienne valeur. Qu’est-ce qui règle le problème ?

- [ ] Appliquer la ConfigMap une deuxième fois
- [x] `kubectl rollout restart deployment/web`
- [ ] Attendre une minute, que le kubelet mette à jour la variable

Explanation: Un processus reçoit ses variables d’environnement à son démarrage, donc seuls les nouveaux conteneurs voient la nouvelle valeur. Attendre aide pour une ConfigMap montée sous forme de fichiers, que le kubelet met à jour au bout d’une minute environ, mais jamais pour des variables d’environnement.

## Les Secrets

Quelles affirmations sur les Secrets sont vraies ?

- [x] Toute personne qui peut lire le Secret peut décoder ses valeurs
- [ ] Grâce au Base64, on peut faire un commit d’un manifeste de Secret dans Git sans risque
- [x] Monter un Secret sous forme de fichiers garde la valeur hors de l’environnement du processus
- [ ] `kubectl describe secret` affiche les valeurs en clair

Explanation: Base64 est un encodage, et `base64 --decode` l’inverse sans aucune clé. C’est pour cela que l’accès aux Secrets doit être limité, et que les manifestes contenant des Secrets restent hors de Git. `kubectl describe` n’affiche que la taille de chaque valeur.

## Sondes et ressources

Quelles affirmations sont vraies ?

- [x] Une readiness probe en échec retire le Pod de ses Services, sans le redémarrer
- [ ] Une liveness probe en échec retire le Pod de ses Services, mais ne le redémarre jamais
- [x] Un Pod dont la request de CPU ne tient sur aucun nœud reste `Pending`
- [ ] Un conteneur qui utilise plus de mémoire que sa limite est ralenti jusqu’à ce qu’il en utilise moins

Explanation: La readiness probe décide si un Pod reçoit du trafic, et la liveness probe si son conteneur est redémarré. Le scheduler place les Pods selon leurs requests, donc une request qu’aucun nœud ne peut satisfaire laisse le Pod en attente. Dépasser la limite de CPU ralentit un conteneur, mais dépasser la limite de mémoire le fait tuer, avec la raison `OOMKilled`.

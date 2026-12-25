---
translationOf: 25b8d77caad5
title: Vérifiez vos acquis
description: Cinq questions sur les clusters, les Pods et les Deployments.
---

## Question 1

Vous avez créé un Pod à partir de `pod.yaml`, sans Deployment, puis vous l’avez supprimé avec `kubectl delete pod hello`. Que se passe-t-il ensuite ?

- [ ] Kubernetes en crée un nouveau, parce que les Pods se réparent d’eux-mêmes
- [ ] Le kubelet le redémarre sur le même nœud
- [x] Rien : le Pod a disparu jusqu’à ce que vous appliquiez de nouveau le fichier

Explanation: Le kubelet redémarre un *conteneur* qui plante à l’intérieur d’un Pod qui existe encore. Remplacer un Pod supprimé, ou perdu avec son nœud, est le travail d’un contrôleur, comme le ReplicaSet derrière un Deployment. Un Pod seul n’a pas de propriétaire de ce genre.

## Question 2

Lesquels de ces éléments font partie du plan de contrôle ?

- [x] Le serveur d’API
- [x] Le scheduler
- [x] etcd
- [ ] Le kubelet
- [ ] Le runtime de conteneurs

Explanation: Le plan de contrôle enregistre l’état souhaité (etcd), reçoit toutes les requêtes (le serveur d’API) et décide où tournent les Pods (le scheduler). Le kubelet et le runtime de conteneurs tournent sur chaque nœud, où ils démarrent et surveillent les conteneurs.

## Question 3

Comment un ReplicaSet trouve-t-il les Pods dont il est responsable ?

- [ ] Par le début de leur nom
- [x] Par leurs labels, qui doivent correspondre à son sélecteur
- [ ] Par le nœud sur lequel ils tournent

Explanation: Le nom du ReplicaSet n’apparaît dans le nom des Pods que pour aider les humains à les lire. Kubernetes se fie aux labels : le sélecteur `app: web` signifie « les Pods qui portent le label `app: web` ». C’est aussi pour cela que le sélecteur doit correspondre aux labels du template.

## Question 4

Vous lancez `kubectl scale deployment web --replicas=5`, mais `deployment.yaml` indique toujours `replicas: 3`. Que se passe-t-il au prochain `kubectl apply --filename deployment.yaml` ?

- [ ] Rien : le cluster garde 5 Pods, parce que la dernière commande l’emporte
- [x] Le Deployment revient à 3 Pods
- [ ] kubectl refuse le fichier, parce qu’il ne correspond pas au cluster

Explanation: `apply` fait correspondre le cluster au fichier, et le fichier indique 3. Modifiez d’abord le fichier, et vous n’aurez jamais à vous souvenir de ce qui a été changé à la main.

## Question 5

Vous appliquez un nouveau tag d’image qui n’existe pas. Quelles affirmations sont vraies ?

- [x] Les nouveaux Pods affichent `ErrImagePull` ou `ImagePullBackOff`
- [x] La plupart des anciens Pods continuent de tourner et de répondre aux requêtes
- [ ] Kubernetes arrête d’abord tous les anciens Pods, donc l’application est indisponible
- [x] `kubectl rollout undo deployment/web` revient à la version précédente

Explanation: Une mise à jour progressive remplace les Pods quelques-uns à la fois, et ne retire les anciens que tant qu’il reste assez de Pods disponibles. Quand les nouveaux Pods ne démarrent jamais, la mise à jour s’arrête à mi-chemin, et l’ancienne version continue de répondre. Après un `undo`, remettez aussi la version qui fonctionne dans le fichier.

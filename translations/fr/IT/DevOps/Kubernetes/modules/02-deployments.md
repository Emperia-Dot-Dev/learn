---
translationOf: c499e0d0c20c
title: Les Deployments
description: Gardez plusieurs copies d’un Pod en marche, changez leur nombre, mettez-les à jour sans interruption de service, et revenez en arrière.
---

# Les Deployments

Vous créerez rarement un Pod vous-même. Vous créez un **Deployment** : il décrit les Pods que vous voulez et leur nombre, et un contrôleur s’assure qu’ils existent. L’application utilisée dans la suite du cours est `traefik/whoami`, un tout petit serveur web qui répond à chaque requête avec le nom du Pod qui l’a traitée. Vous voyez ainsi toujours quelle copie a fait le travail.

```yaml title="deployment.yaml" {6-9,12-13}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: traefik/whoami:v1.11.0
          ports:
            - containerPort: 80
```

Tout ce qui se trouve sous `template` est un manifeste de Pod sans son `apiVersion` ni son `kind` : le Deployment en tire chacun de ses Pods, et `replicas` indique combien il doit en garder. L’image a une version exacte, pour que tous les Pods exécutent le même code et que ce soit vous qui décidiez quand il change. Appliquez le fichier, puis listez les Pods :

```console
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6k9wv   1/1     Running   0          36s
web-95c5fff4-6ttmk   1/1     Running   0          36s
web-95c5fff4-knl8b   1/1     Running   0          36s
```

## La couche intermédiaire

Un Deployment ne crée pas les Pods directement. Il crée un **ReplicaSet**, dont la seule tâche est de garder en marche le bon nombre de Pods identiques. Les noms des Pods montrent cette chaîne : le Deployment, puis un suffixe pour le ReplicaSet, puis un autre pour le Pod. `kubectl get deployments` et `kubectl get replicasets` listent les deux niveaux supérieurs.

## L’auto-réparation

Supprimez l’un des Pods, en prenant un nom dans votre propre liste, et regardez de nouveau :

```console
$ kubectl delete pod web-95c5fff4-6k9wv
pod "web-95c5fff4-6k9wv" deleted from default namespace
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6d4b6   1/1     Running   0          1s
web-95c5fff4-6ttmk   1/1     Running   0          38s
web-95c5fff4-knl8b   1/1     Running   0          38s
```

Le ReplicaSet a compté deux Pods là où il en fallait trois, et en a créé un. Quand un nœud tombe en panne, il se passe la même chose pour tous ses Pods : ils sont recréés sur les nœuds restants.

## Labels et sélecteurs

Comment le ReplicaSet sait-il quels Pods sont les siens ? Pas par leur nom, mais par des **labels** : des paires clé-valeur que vous pouvez attacher à n’importe quel objet. Le template donne à chaque Pod le label `app: web`, et le `selector` dit « les Pods qui portent le label `app: web` sont à moi ». `kubectl get pods --show-labels` les affiche, et `kubectl get pods --selector app=web` ne liste que les Pods qui portent ce label. Dans la leçon suivante, un Service utilise le même sélecteur pour trouver les Pods vers lesquels il envoie le trafic.

> [!WARNING]
> Le `selector` d’un Deployment ne peut plus être modifié une fois le Deployment créé, et il doit correspondre aux labels du template. Choisissez des labels qui disent ce que sont les Pods, comme `app: web`, et pas quelque chose qui change, comme un numéro de version.

## Changer le nombre de copies

Remplacez `replicas: 3` par `replicas: 5` dans le fichier et appliquez-le de nouveau. Deux nouveaux Pods démarrent, et les trois autres ne sont pas touchés. `kubectl scale deployment web --replicas=2` change le nombre sans passer par le fichier. Le fichier ne décrit alors plus ce qui tourne, et le prochain `apply` remet discrètement l’ancien nombre. Faites du fichier votre unique source de vérité, et modifiez-le en premier.

## Les mises à jour progressives

Dans `deployment.yaml`, remplacez l’image par la version suivante, `traefik/whoami:v1.12.0`. Appliquez le fichier, puis suivez la mise à jour :

```bash
kubectl apply --filename deployment.yaml
kubectl rollout status deployment/web
```

Kubernetes n’arrête pas tous les Pods pour en démarrer de nouveaux ensuite. Il crée un second ReplicaSet à partir du nouveau template et déplace quelques Pods à la fois : il en démarre un nouveau, attend qu’il tourne, puis en arrête un ancien. L’application continue de répondre pendant tout ce temps. Par défaut, il peut manquer au plus un quart des Pods pendant la mise à jour, et il peut y en avoir au plus un quart en trop. Ensuite, l’ancien ReplicaSet reste en place, sans aucun Pod. Il garde en mémoire la version précédente, et c’est ce qui permet de revenir en arrière rapidement :

```console
$ kubectl get replicasets
NAME             DESIRED   CURRENT   READY   AGE
web-68f68cdb5f   5         5         5       16s
web-95c5fff4     0         0         0       90s
```

## Quand une mise à jour se passe mal

Indiquez une version de l’image qui n’existe pas, `traefik/whoami:v9.9.9`, et appliquez :

```console
$ kubectl get pods
NAME                   READY   STATUS             RESTARTS   AGE
web-68f68cdb5f-bg96k   1/1     Running            0          48s
...
web-69df4547cd-fp5vc   0/1     ErrImagePull       0          41s
web-69df4547cd-gz2s6   0/1     ImagePullBackOff   0          41s
```

Les nouveaux Pods ne peuvent pas démarrer, donc la mise à jour s’arrête là, et quatre anciens Pods continuent de répondre. `kubectl describe pod` sur l’un des nouveaux Pods en donne la raison : l’image est `not found`. Le moyen le plus propre de revenir en arrière est de remettre `v1.12.0` dans le fichier et de l’appliquer. Si c’est urgent, `kubectl rollout history deployment/web` liste les révisions, et une seule commande revient à la précédente :

```bash
kubectl rollout undo deployment/web
```

kubectl affiche un avertissement : le retour en arrière modifie le cluster, pas votre fichier. Corrigez aussi le fichier, sinon le prochain `apply` ramène la version cassée.

## À vous de jouer

1. Lancez `kubectl get pods --watch` dans un deuxième terminal (Ctrl+C l’arrête). Remettez l’image `v1.11.0`, appliquez, et observez le remplacement des Pods.
2. Supprimez deux Pods avec une seule commande, `kubectl delete pod <first> <second>`. Combien de temps le Deployment met-il à s’en remettre ?
3. Remplacez le label du template par `app: website`, mais laissez le sélecteur tel quel, et appliquez. Que dit l’erreur, et qu’est-ce qui tournerait mal si Kubernetes acceptait la modification ?

Quand vous avez terminé, vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).

Ensuite : [donner aux Pods une adresse stable](03-services-and-networking.md).

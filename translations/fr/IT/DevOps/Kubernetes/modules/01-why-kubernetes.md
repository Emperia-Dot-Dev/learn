---
translationOf: 307c2d8c64c3
title: Pourquoi Kubernetes
description: Ce qu’un cluster fait pour vous, comment en faire tourner un sur votre propre machine, et comment démarrer votre premier Pod.
---

# Pourquoi Kubernetes

Avec Docker, vous donnez des instructions à une machine : démarre ce conteneur, arrête celui-là. Si le processus à l’intérieur plante, le conteneur reste arrêté, sauf si vous avez défini une politique de redémarrage. Si la machine tombe en panne, tout ce qu’elle faisait tourner disparaît jusqu’à ce que quelqu’un s’en aperçoive.

Kubernetes inverse la logique. Vous ne lui dites pas ce qu’il doit *faire*, vous lui dites ce qui doit *exister* : non pas « démarre trois conteneurs à partir de cette image », mais « trois conteneurs de cette image doivent tourner ». Cette phrase est un **état souhaité**. Kubernetes l’enregistre, la compare avec ce qui tourne vraiment et comble chaque écart qu’il trouve, encore et encore. Si un conteneur plante ou si une machine disparaît, un remplaçant démarre ailleurs. C’est ce qu’on appelle l’**auto-réparation** : rien n’est réparé, les pièces cassées sont remplacées.

## Les parties d’un cluster

| Partie | Tourne sur | Ce qu’elle fait |
| --- | --- | --- |
| Serveur d’API | Plan de contrôle | La porte d’entrée. `kubectl` et toutes les autres parties s’adressent à lui |
| etcd | Plan de contrôle | Une base de données qui enregistre l’état souhaité |
| Scheduler | Plan de contrôle | Choisit un nœud pour chaque nouveau Pod |
| Gestionnaire de contrôleurs | Plan de contrôle | Fait tourner les boucles qui comparent et corrigent |
| kubelet | Chaque nœud | Démarre les conteneurs sur son nœud et garde un œil sur eux |
| Runtime de conteneurs | Chaque nœud | Exécute les conteneurs, comme Docker sur votre machine |

Sur un ordinateur portable, tout cela tient sur une seule machine. En production, le plan de contrôle dispose généralement de trois machines rien que pour lui, pour que la perte de l’une d’elles n’arrête pas le cluster.

## Un cluster sur votre machine

Ce cours utilise **kind**, abréviation de *Kubernetes in Docker*. Il fait tourner un cluster complet dans un conteneur Docker, et se jette aussi vite qu’il se crée. Installez deux programmes : [kubectl](https://kubernetes.io/docs/tasks/tools/), le client en ligne de commande de tous les clusters Kubernetes, et [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) lui-même. Ensuite, avec Docker en marche :

```bash
kind create cluster
```

kind démarre un conteneur nommé `kind-control-plane` et configure `kubectl` pour qu’il s’adresse à lui. La première fois prend quelques minutes, car il télécharge l’image du nœud. Vérifiez que le cluster répond :

```console
$ kubectl get nodes
NAME                 STATUS   ROLES           AGE   VERSION
kind-control-plane   Ready    control-plane   95s   v1.37.0
```

Un seul nœud suffit pour apprendre : il fait tourner le plan de contrôle, et aussi vos applications.

> [!NOTE]
> minikube, k3d et l’option Kubernetes dans les réglages de Docker Desktop vous donnent aussi un cluster local. Ils diffèrent par la façon de créer le cluster, pas par la façon de l’utiliser : les commandes `kubectl` de ce cours fonctionnent de la même manière sur chacun d’eux.

## Votre premier Pod

Kubernetes ne fait pas tourner de conteneurs isolés. La plus petite chose qu’il fait tourner est un **Pod** : un conteneur, ou quelques conteneurs étroitement liés qui partagent une adresse réseau. Vous le décrivez dans un fichier YAML appelé **manifeste** :

```yaml title="pod.yaml"
apiVersion: v1
kind: Pod
metadata:
  name: hello
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
```

`apiVersion` et `kind` indiquent de quel type d’objet il s’agit, `metadata` lui donne un nom et `spec` décrit l’état souhaité. Chaque manifeste comporte ces quatre parties. Envoyez-le au cluster :

```console
$ kubectl apply --filename pod.yaml
pod/hello created
$ kubectl get pods
NAME    READY   STATUS    RESTARTS   AGE
hello   1/1     Running   0          72s
```

`apply` signifie « fais correspondre le cluster à ce fichier » : la commande crée ce qui manque et modifie ce qui diffère, si bien que vous pouvez la relancer après chaque modification. La forme courte de `--filename` est `-f`. Si le statut indique encore `ContainerCreating`, l’image est en cours de téléchargement ; redemandez dans un instant.

## Parler au cluster

Toutes les commandes `kubectl` ont la même forme : un verbe, un type d’objet et souvent un nom.

```bash
kubectl get pods --output wide     # list, with each Pod's node and IP address
kubectl describe pod hello         # every detail, and the recent events
kubectl logs hello                 # what the container printed
kubectl exec hello -- nginx -v     # run a command inside the container
```

Tout ce qui suit `--` est la commande à exécuter dans le conteneur, et non une option de `kubectl`. Quand un Pod ne démarre pas, regardez d’abord `describe`. Les événements, à la fin, racontent son histoire :

```text
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  73s   default-scheduler  Successfully assigned default/hello to kind-control-plane
  Normal  Pulling    73s   kubelet            spec.containers{nginx}: Pulling image "nginx:alpine"
  ...
  Normal  Started    37s   kubelet            spec.containers{nginx}: Container started
```

Vous voyez les parties du cluster à l’œuvre : le scheduler a choisi un nœud, puis le kubelet de ce nœud a téléchargé l’image et démarré le conteneur.

## Un Pod seul ne se répare pas

```console
$ kubectl delete pod hello
pod "hello" deleted from default namespace
$ kubectl get pods
No resources found in default namespace.
```

Rien ne le fait revenir. Le kubelet redémarre un conteneur qui plante à l’intérieur d’un Pod, mais quand le Pod lui-même est supprimé, ou que son nœud tombe en panne, personne n’en crée un nouveau. Pour cela, un Pod a besoin d’un propriétaire qui veille sur lui.

## À vous de jouer

1. Appliquez de nouveau `pod.yaml` et lancez `kubectl get pods --output wide`. Sur quel nœud se trouve le Pod, et quelle adresse IP a-t-il reçue ?
2. Copiez `pod.yaml` vers `pod2.yaml`, remplacez `name: hello` par `name: hello2` dans la copie, et appliquez-la. Combien de Pods y a-t-il maintenant, et pourquoi le premier n’a-t-il pas été touché ?
3. Ouvrez un shell dans le conteneur avec `kubectl exec --stdin --tty hello -- sh`, et lancez `hostname`. D’où vient ce nom ? Tapez `exit` pour sortir.

Quand vous avez terminé, supprimez les deux Pods avec `kubectl delete pod hello hello2`.

Ensuite : [garder des Pods en marche avec les Deployments](02-deployments.md).

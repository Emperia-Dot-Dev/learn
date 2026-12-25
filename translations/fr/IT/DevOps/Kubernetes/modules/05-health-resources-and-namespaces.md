---
translationOf: f0f163ea058c
title: Santé, ressources et namespaces
description: Laissez le cluster repérer un conteneur défaillant, donnez à chaque conteneur sa part de la machine, et séparez les applications.
---

# Santé, ressources et namespaces

Jusqu’ici, Kubernetes ne savait qu’une chose sur chaque conteneur : si son processus tourne. Un processus peut tourner et pourtant ne servir à rien, coincé dans une boucle ou encore en train de charger ses données. Cette leçon en dit plus au cluster : comment vérifier la santé d’un conteneur, et quelle part de la machine il lui faut.

## Les sondes

Une **sonde** (probe) est une vérification que le kubelet effectue sur un conteneur, encore et encore. Deux types comptent plus que les autres :

| Sonde | Elle demande | Quand elle échoue |
| --- | --- | --- |
| Readiness | Ce conteneur peut-il recevoir du trafic en ce moment ? | Le Pod est retiré de ses Services jusqu’à ce que la vérification réussisse de nouveau |
| Liveness | Ce conteneur fonctionne-t-il encore, tout simplement ? | Le conteneur est redémarré |

`whoami` répond sur `/health` avec le statut 200 tant qu’il est en bonne santé. Ajoutez les deux sondes au conteneur dans `deployment.yaml`, sous `env` :

```yaml title="deployment.yaml"
          readinessProbe:
            httpGet:
              path: /health
              port: 80
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health
              port: 80
            periodSeconds: 10
```

Mettez aussi `replicas: 3`, pour que la sortie reste courte, et appliquez. Par défaut, une sonde est considérée en échec après trois vérifications ratées d’affilée : cette readiness probe réagit donc en 15 secondes environ, et la liveness probe en 30 secondes environ.

Pour les voir à l’œuvre, cassez un Pod exprès : une requête POST sur `/health` fixe le code de statut que `whoami` renvoie. Redirigez un port vers l’un des Pods, en prenant un nom dans `kubectl get pods`, par exemple `kubectl port-forward pod/web-6d476c6cc8-sgrl9 8080:80`. Dans un deuxième terminal, cassez ce Pod, puis observez ce qui se passe :

```bash
curl --request POST --data 500 http://localhost:8080/health
kubectl get pods --watch
```

```console
NAME                   READY   STATUS    RESTARTS       AGE
web-6d476c6cc8-sgrl9   1/1     Running   0              4m48s
...
web-6d476c6cc8-sgrl9   0/1     Running   0              5m1s
web-6d476c6cc8-sgrl9   0/1     Running   1 (0s ago)     5m11s
web-6d476c6cc8-sgrl9   1/1     Running   1 (0s ago)     5m11s
```

C’est d’abord la readiness probe qui échoue : `READY` passe à `0/1`, et le Service cesse d’envoyer des requêtes à ce Pod. Puis la liveness probe échoue, et le kubelet redémarre le conteneur. Le nouveau conteneur répond de nouveau 200, donc le Pod redevient prêt. Les événements de `kubectl describe pod` racontent la même histoire : `Readiness probe failed`, `Liveness probe failed`, puis `Container web failed liveness probe, will be restarted`.

> [!WARNING]
> Une liveness probe ne doit vérifier que le conteneur lui-même. Si elle vérifie aussi une base de données, une panne de la base fait redémarrer par Kubernetes toutes les copies de votre application, ce qui ne règle rien. Pour les applications qui mettent longtemps à démarrer, ajoutez une `startupProbe`, pour que la liveness probe les laisse tranquilles jusqu’à ce qu’elles aient démarré.

## Requests et limites

Un conteneur peut indiquer de combien il a besoin, et combien il peut utiliser au maximum. Ajoutez ceci sous les sondes :

```yaml title="deployment.yaml"
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
```

- Une **request** est réservée au conteneur. Le scheduler ne place un Pod que sur un nœud qui a encore assez de capacité, et un Pod dont les requests ne tiennent sur aucun nœud reste `Pending`. `50m` signifie 50 millicœurs, un vingtième de cœur de processeur, et `Mi` signifie mébioctets.
- Une **limite** est un plafond. Un conteneur qui veut plus de CPU que sa limite est ralenti. Un conteneur qui utilise plus de mémoire que sa limite est tué, et son statut affiche `OOMKilled`.

Il n’y a pas de limite de CPU ici, donc le conteneur peut utiliser le CPU inoccupé quand le nœud en a. Sans requests, en revanche, le scheduler ne peut pas savoir de combien de place un Pod a besoin, et un seul conteneur gourmand peut affamer ses voisins. Définissez des requests pour tout ce que vous déployez.

## Les namespaces

Un **namespace** est un groupe nommé d’objets dans un cluster. Les équipes et les environnements ont chacun le leur, pour que les noms n’entrent pas en conflit et que l’on puisse définir des permissions et des quotas pour chacun. Tout ce que vous avez créé jusqu’ici est allé dans `default`, et `kube-system` contient les parties du cluster lui-même. Sur kind, le plan de contrôle de la première leçon y tourne, sous forme de Pods :

```console
$ kubectl get pods --namespace kube-system
NAME                                         READY   STATUS    RESTARTS   AGE
coredns-559f6c778d-dpznh                     1/1     Running   0          22m
etcd-kind-control-plane                      1/1     Running   0          22m
kube-apiserver-kind-control-plane            1/1     Running   0          22m
...
```

Créez un namespace avec une deuxième application dedans. `kubectl create deployment` et `kubectl expose` créent un Deployment et un Service sans écrire aucun fichier :

```bash
kubectl create namespace staging
kubectl create deployment hello --image=traefik/whoami:v1.12.0 --namespace staging
kubectl expose deployment hello --port 80 --namespace staging
```

`kubectl get pods` ne liste pas le nouveau Pod tant que vous n’ajoutez pas `--namespace staging`. Dans un shell client, qui tourne dans `default`, le nom court échoue et le nom avec le namespace fonctionne :

```console
/ # wget -qO- http://hello | head -1
wget: bad address 'hello'
/ # wget -qO- http://hello.staging | head -1
Hostname: hello-5b8c6ff5-b96v6
```

`kubectl config set-context --current --namespace=staging` fait de `staging` le namespace par défaut de vos commandes, jusqu’à ce que vous remettiez `default`. `kubectl delete namespace staging` supprime le namespace et tout ce qu’il contient : un moyen rapide de faire le ménage, et une commande dangereuse sur un cluster partagé.

> [!NOTE]
> Les namespaces séparent des noms, pas des réseaux. Par défaut, n’importe quel Pod peut toujours se connecter à n’importe quel autre. Les network policies et les permissions RBAC s’appuient sur les namespaces pour restreindre cela.

## À vous de jouer

1. Fixez la request de CPU à `"100"`, soit cent cœurs, et appliquez. Quel statut a le nouveau Pod, que disent ses événements, et pourquoi les anciens Pods continuent-ils de tourner ? Remettez ensuite l’ancienne valeur.
2. Remplacez le port de la liveness probe par `8080`, où rien n’écoute, et appliquez. Surveillez la colonne `RESTARTS` pendant deux minutes. Pourquoi les Pods sont-ils quand même considérés comme prêts ?
3. Créez votre propre namespace, et appliquez-y `deployment.yaml` avec `--namespace`. Pourquoi ces Pods ne démarrent-ils pas ?

Quand vous avez terminé, supprimez le cluster avec `kind delete cluster`, et vérifiez ce que vous avez appris avec le [quiz final](../quizzes/final-quiz.md).

Ensuite : [pour aller plus loin](../resources.md).

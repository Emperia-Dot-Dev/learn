---
translationOf: 10b9fe7d5db5
title: Services et réseau
description: Donnez à un groupe de Pods un nom stable, trouvez-le par le DNS, et joignez-le depuis votre propre machine.
---

# Services et réseau

Chaque Pod reçoit sa propre adresse IP, que `kubectl get pods --output wide` affiche. Mais les Pods sont remplacés en permanence, et chaque remplaçant reçoit une nouvelle adresse. Personne n’a envie de tenir une liste d’adresses à jour : il vous faut une adresse qui ne bouge pas.

## Un Service

Un **Service** donne à un groupe de Pods un nom et une adresse IP stables, et répartit les connexions entre eux. Il trouve ses Pods avec un sélecteur de labels, exactement comme le ReplicaSet :

```yaml title="service.yaml"
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

`port` est le port sur lequel le Service écoute, et `targetPort` celui des conteneurs vers lesquels il transmet. Ils sont souvent identiques, mais ce n’est pas obligatoire. Appliquez le fichier, puis listez les Services :

```console
$ kubectl get services
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes   ClusterIP   10.96.0.1      <none>        443/TCP   7m37s
web          ClusterIP   10.96.237.27   <none>        80/TCP    0s
```

`ClusterIP` est le type par défaut : une adresse qui ne fonctionne qu’à l’intérieur du cluster. Le Service `kubernetes` est le serveur d’API lui-même. Derrière le Service, Kubernetes tient une liste des Pods correspondants qui sont prêts à recevoir du trafic, et la met à jour chaque fois qu’un Pod arrive ou disparaît. `kubectl get endpointslices --selector kubernetes.io/service-name=web` affiche cette liste.

## Trouver un Service par son nom

À l’intérieur du cluster, chaque Service a un nom DNS. Pour l’essayer, démarrez un Pod temporaire avec un shell :

```bash
kubectl run client --rm --stdin --tty --image=busybox:1.37 --restart=Never -- sh
```

`kubectl run` crée un Pod unique, un peu comme `docker run` crée un conteneur. `--rm` le supprime quand vous sortez, `--stdin --tty` le relie à votre terminal, et `--restart=Never` empêche Kubernetes de le redémarrer. kubectl avertit d’abord que la session est enregistrée dans les logs du conteneur, ce qui est normal. Ensuite, interrogez le Service plusieurs fois :

```console
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-mszp9
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-lmwpc
```

Le nom `web` mène au Service, et chaque nouvelle connexion peut aboutir sur un Pod différent. Retirez `| head -1` pour voir la réponse complète. Tapez `exit` quand vous avez terminé, et le Pod est supprimé. Le nom court fonctionne depuis les Pods du même namespace. Le nom complet est `web.default.svc.cluster.local` : le Service, son namespace, puis une terminaison fixe. C’est la même idée que les noms de services dans Docker Compose, avec en plus la répartition de charge entre les copies.

## Joindre le cluster depuis votre machine

Une adresse IP de cluster ne fonctionne pas en dehors du cluster. Il existe plusieurs façons de joindre un Service depuis votre propre navigateur ou avec `curl`. La **redirection de port** relie un port de votre machine au Service, tant que la commande tourne :

```console
$ kubectl port-forward service/web 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
```

Ouvrez <http://localhost:8080>, ou lancez `curl http://localhost:8080` dans un deuxième terminal. Comme avec `--publish` dans Docker, votre port vient en premier. Appuyez sur Ctrl+C pour arrêter. La redirection de port choisit un seul Pod et lui envoie tout, donc le nom d’hôte dans la réponse ne change pas. C’est un outil de débogage, pas le moyen par lequel les utilisateurs accèdent à une application.

Un Service de type **NodePort** ouvre le même port sur chaque nœud, entre 30000 et 32767, et le redirige vers les Pods :

```yaml title="service.yaml" {2,8}
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
```

Après un `apply`, `kubectl get service web` affiche le port sous la forme `80:30080/TCP`. Sur un vrai cluster, vous utiliseriez maintenant l’adresse de n’importe quel nœud. Avec kind, le nœud est un conteneur Docker dont les ports ne sont pas publiés sur votre machine, alors posez la question depuis l’intérieur : `docker exec kind-control-plane curl -s http://localhost:30080`.

Pour ouvrir les ports des nœuds dans votre navigateur, kind doit les publier au moment de créer le cluster, avec des [correspondances de ports supplémentaires](https://kind.sigs.k8s.io/docs/user/configuration/#extra-port-mappings). Chez un fournisseur de cloud, un Service de type **LoadBalancer** obtient un vrai répartiteur de charge, avec une adresse publique, devant les nœuds. kind n’a pas de cloud à qui le demander, donc son `EXTERNAL-IP` reste à `<pending>`.

## Un rapide coup d’œil à Ingress

Un site web a généralement une seule entrée publique, qui envoie chaque requête vers le bon Service, selon le nom d’hôte ou le chemin. Dans Kubernetes, ces règles forment un **Ingress** :

```yaml title="ingress.yaml"
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  rules:
    - host: web.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

Un Ingress n’est qu’une liste de règles. Un **contrôleur Ingress**, un serveur web qui tourne dans le cluster, les lit et se charge du routage. kind n’en installe pas, donc ce fichier n’y a aucun effet. Les clusters dans le cloud, et certains clusters locaux comme k3s, sont livrés avec un contrôleur.

> [!NOTE]
> L’API Ingress est figée. Elle continue de fonctionner, mais les nouvelles fonctionnalités arrivent dans celle qui lui succède, la [Gateway API](https://gateway-api.sigs.k8s.io/). Vous rencontrerez les deux dans de vrais clusters.

## À vous de jouer

1. Mettez `replicas: 1` dans `deployment.yaml`, appliquez, et interrogez le Service plusieurs fois depuis le Pod client. Qu’est-ce qui change ? Remettez ensuite la valeur 5.
2. Remplacez `targetPort` par `8080` dans `service.yaml` et appliquez. Que dit `wget` maintenant, et pourquoi ? Remettez la valeur d’origine.
3. Appliquez `ingress.yaml` et lancez `kubectl get ingress`. Pourquoi la colonne `ADDRESS` est-elle vide ?

Ensuite : [configurer l’application sans la reconstruire](04-configuration-and-secrets.md).

---
translationOf: 3907929a3eaf
title: Configuration et Secrets
description: Transmettez des réglages et des mots de passe aux conteneurs sous forme de variables d’environnement ou de fichiers, sans reconstruire l’image.
---

# Configuration et Secrets

La même image doit tourner en développement, en test et en production. Ce qui change de l’un à l’autre, c’est la configuration : un nom, une adresse, un mot de passe. Avec Docker, vous les transmettiez avec `--env`. Dans Kubernetes, vous les enregistrez dans le cluster sous forme de **ConfigMaps** et de **Secrets**, et les Pods y font référence.

## Une ConfigMap

Une ConfigMap est un ensemble de clés et de valeurs. Une valeur peut être un mot court ou un fichier entier :

```yaml title="configmap.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
data:
  name: blue
  settings.json: |
    {"theme": "dark", "pageSize": 20}
```

Le `|` ouvre un bloc de texte qui conserve ses retours à la ligne : c’est ainsi qu’on écrit un fichier dans du YAML. Appliquez-la, puis relisez-la avec `kubectl describe configmap web-config`.

## Sous forme de variables d’environnement

`whoami` lit une variable nommée `WHOAMI_NAME` et l’inclut dans sa réponse. Ajoutez une section `env` au conteneur dans `deployment.yaml`, sous `ports` :

```yaml title="deployment.yaml"
          env:
            - name: WHOAMI_NAME
              valueFrom:
                configMapKeyRef:
                  name: web-config
                  key: name
```

Appliquez. Le template a changé, donc le Deployment déploie de nouveaux Pods. Ensuite, interrogez le Service depuis un shell client, comme dans la leçon précédente :

```console
/ # wget -qO- http://web | head -2
Name: blue
Hostname: web-ff87bcc6b-r5lgl
```

Remplacez maintenant `blue` par `green` dans `configmap.yaml`, appliquez, et interrogez de nouveau. La réponse indique toujours `blue`. Un processus reçoit ses variables d’environnement à son démarrage, et ces conteneurs ont démarré avant la modification. `kubectl rollout restart deployment/web` remplace les Pods, quelques-uns à la fois comme dans toute mise à jour progressive, et la réponse indique alors `green`. Une modification de ConfigMap n’atteint jamais d’elle-même les variables d’environnement.

## Sous forme de fichiers

Les applications qui lisent un fichier de configuration peuvent elles aussi le recevoir d’une ConfigMap. Montez la ConfigMap comme un volume, et chaque clé devient un fichier. Ce petit Pod affiche ce qu’il trouve :

```yaml title="config-check.yaml"
apiVersion: v1
kind: Pod
metadata:
  name: config-check
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: busybox:1.37
      command: ["sh", "-c", "ls /etc/web && cat /etc/web/settings.json"]
      volumeMounts:
        - name: config
          mountPath: /etc/web
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: web-config
```

Appliquez-le, attendez quelques secondes, et lisez ce qu’il a affiché :

```console
$ kubectl logs config-check
name
settings.json
{"theme": "dark", "pageSize": 20}
```

`volumes` indique d’où viennent les données, et `volumeMounts` où elles apparaissent dans le conteneur. Contrairement aux variables d’environnement, les fichiers montés sont mis à jour quand la ConfigMap change, au bout d’une minute environ. L’application doit tout de même relire le fichier pour s’en apercevoir.

## Les Secrets

Un **Secret** fonctionne comme une ConfigMap, mais il est fait pour les mots de passe, les jetons et les clés. Créez-en un en ligne de commande, puis regardez ce qui est enregistré :

```console
$ kubectl create secret generic web-secret --from-literal=token=example-token
secret/web-secret created
$ kubectl get secret web-secret --output yaml
apiVersion: v1
data:
  token: ZXhhbXBsZS10b2tlbg==
...
$ kubectl get secret web-secret --output jsonpath='{.data.token}' | base64 --decode
example-token
```

> [!CAUTION]
> Base64 est un encodage, pas un chiffrement : toute personne qui peut lire le Secret peut lire la valeur. Par défaut, les Secrets ne sont même pas chiffrés dans la base de données du cluster. Ne faites jamais de commit d’un manifeste de Secret dans Git, et ne donnez le droit de lire les Secrets qu’au moins de personnes et de programmes possible. Quiconque peut créer des Pods dans un namespace peut lire ses Secrets à travers eux.

Ce que les Secrets apportent, c’est la séparation : ils sont rangés à part de la configuration ordinaire, `kubectl describe` n’affiche pas leurs valeurs, et l’accès à ces valeurs peut être contrôlé séparément. Un conteneur fait référence à un Secret comme à une ConfigMap. Ajoutez ceci sous `WHOAMI_NAME`, dans la même liste `env` :

```yaml title="deployment.yaml"
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: token
```

`kubectl describe pod` affiche alors `API_TOKEN: <set to the key 'token' in secret 'web-secret'>`, jamais la valeur. Monter un Secret sous forme de fichiers est encore plus sûr, avec `secret: {secretName: web-secret}` à la place de la partie `configMap` d’un volume. Les variables d’environnement finissent dans les rapports de plantage, et dans les logs des programmes qui affichent leur environnement. Les fichiers issus d’un Secret sont gardés en mémoire, et jamais écrits sur le disque du nœud.

## À vous de jouer

1. Avec une vraie valeur, `--from-literal` la laisse dans l’historique de votre shell. Écrivez le jeton dans un fichier avec `printf 'example-token' > token.txt`, puis lancez `kubectl create secret generic web-secret-2 --from-file=token=token.txt`. Comparez les deux Secrets. Pourquoi seraient-ils différents si vous utilisiez `echo` au lieu de `printf` ?
2. Modifiez `config-check.yaml` pour monter `web-secret` au lieu de la ConfigMap, et affichez `/etc/web/token`. Supprimez l’ancien Pod `config-check` avant d’appliquer.
3. Supprimez la ConfigMap et lancez `kubectl rollout restart deployment/web`. Quel statut affichent les nouveaux Pods, et pourquoi les anciens continuent-ils de tourner ? Appliquez de nouveau `configmap.yaml` pour rétablir la situation.

Ensuite : [vérifications de santé, ressources et namespaces](05-health-resources-and-namespaces.md).

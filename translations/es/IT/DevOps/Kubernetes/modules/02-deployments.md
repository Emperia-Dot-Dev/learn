---
translationOf: c499e0d0c20c
title: Deployments
description: Mantén en ejecución varias copias de un Pod, escálalas, actualízalas sin interrupciones y vuelve a la versión anterior.
---

# Deployments

Rara vez crearás un Pod directamente. Lo que creas es un **Deployment**: describe qué Pods quieres y cuántos, y un controlador se asegura de que existan. La aplicación del resto del curso es `traefik/whoami`, un servidor web diminuto que responde a cada solicitud con el nombre del Pod que la ha atendido, así que siempre puedes ver qué copia ha hecho el trabajo.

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

Todo lo que hay bajo `template` es un manifiesto de Pod sin su `apiVersion` ni su `kind`: el Deployment crea cada uno de sus Pods a partir de él, y `replicas` dice cuántos debe mantener. La imagen lleva una versión exacta, para que todos los Pods ejecuten el mismo código y seas tú quien decida cuándo cambia. Aplica el archivo y muestra la lista de Pods:

```console
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6k9wv   1/1     Running   0          36s
web-95c5fff4-6ttmk   1/1     Running   0          36s
web-95c5fff4-knl8b   1/1     Running   0          36s
```

## La capa intermedia

Un Deployment no crea los Pods directamente. Crea un **ReplicaSet**, cuyo único trabajo es mantener en ejecución el número correcto de Pods idénticos. Los nombres de los Pods muestran la cadena: el Deployment, después un sufijo para el ReplicaSet y después otro para el Pod. `kubectl get deployments` y `kubectl get replicasets` muestran los dos niveles superiores.

## Autorreparación

Elimina uno de los Pods, con un nombre de tu propia lista, y vuelve a mirar:

```console
$ kubectl delete pod web-95c5fff4-6k9wv
pod "web-95c5fff4-6k9wv" deleted from default namespace
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6d4b6   1/1     Running   0          1s
web-95c5fff4-6ttmk   1/1     Running   0          38s
web-95c5fff4-knl8b   1/1     Running   0          38s
```

El ReplicaSet ha contado dos Pods donde quería tres, y ha creado uno. Cuando falla un nodo, pasa lo mismo con todos sus Pods: se vuelven a crear en los nodos que quedan.

## Etiquetas y selectores

¿Cómo sabe el ReplicaSet qué Pods son suyos? No por el nombre, sino por las **etiquetas** (labels): pares clave-valor que puedes añadir a cualquier objeto. La plantilla da a cada Pod la etiqueta `app: web`, y el `selector` dice «los Pods con la etiqueta `app: web` son míos». `kubectl get pods --show-labels` muestra las etiquetas, y `kubectl get pods --selector app=web` muestra solo los Pods que llevan esa etiqueta. En la siguiente lección, un Service usa el mismo selector para encontrar los Pods a los que envía tráfico.

> [!WARNING]
> El `selector` de un Deployment no se puede cambiar una vez creado, y debe coincidir con las etiquetas de la plantilla. Elige etiquetas que digan qué son los Pods, como `app: web`, y no algo que cambia, como un número de versión.

## Escalar

Cambia `replicas: 3` por `replicas: 5` en el archivo y vuelve a aplicarlo. Se inician dos Pods nuevos, y los otros tres no se tocan. `kubectl scale deployment web --replicas=2` cambia el número sin pasar por el archivo. Entonces el archivo ya no describe lo que se está ejecutando, y el siguiente `apply` devuelve el número a su valor anterior sin avisar. Haz que el archivo sea la única fuente de verdad, y cámbialo siempre primero.

## Actualizaciones progresivas

Cambia la imagen de `deployment.yaml` a la siguiente versión, `traefik/whoami:v1.12.0`. Aplica el archivo y sigue la actualización:

```bash
kubectl apply --filename deployment.yaml
kubectl rollout status deployment/web
```

Kubernetes no detiene todos los Pods para iniciar después los nuevos. Crea un segundo ReplicaSet a partir de la nueva plantilla y mueve unos pocos Pods cada vez: inicia uno nuevo, espera a que funcione y detiene uno antiguo. La aplicación sigue respondiendo todo el tiempo. De forma predeterminada, durante la actualización puede faltar como mucho una cuarta parte de los Pods, y puede sobrar como mucho otra cuarta parte. Al terminar, el ReplicaSet antiguo se queda, sin Pods. Recuerda la versión anterior, y eso es lo que permite volver atrás tan rápido:

```console
$ kubectl get replicasets
NAME             DESIRED   CURRENT   READY   AGE
web-68f68cdb5f   5         5         5       16s
web-95c5fff4     0         0         0       90s
```

## Cuando una actualización sale mal

Pon como imagen una versión que no existe, `traefik/whoami:v9.9.9`, y aplica:

```console
$ kubectl get pods
NAME                   READY   STATUS             RESTARTS   AGE
web-68f68cdb5f-bg96k   1/1     Running            0          48s
...
web-69df4547cd-fp5vc   0/1     ErrImagePull       0          41s
web-69df4547cd-gz2s6   0/1     ImagePullBackOff   0          41s
```

Los Pods nuevos no pueden arrancar, así que la actualización se detiene ahí, y cuatro Pods antiguos siguen atendiendo. `kubectl describe pod` sobre uno de los Pods nuevos dice por qué: la imagen no se ha encontrado (`not found`). La forma más limpia de volver atrás es poner de nuevo `v1.12.0` en el archivo y aplicarlo. Si tienes prisa, `kubectl rollout history deployment/web` muestra las revisiones, y un solo comando vuelve a la anterior:

```bash
kubectl rollout undo deployment/web
```

kubectl muestra una advertencia: la reversión cambia el clúster, no tu archivo. Corrige también el archivo, o el siguiente `apply` traerá de vuelta la versión rota.

## Pruébalo tú

1. Ejecuta `kubectl get pods --watch` en una segunda terminal (Ctrl+C lo detiene). Vuelve a poner la imagen `v1.11.0`, aplica y observa cómo se sustituyen los Pods.
2. Elimina dos Pods con un solo comando, `kubectl delete pod <first> <second>`. ¿Cuánto tarda el Deployment en recuperarse?
3. Cambia la etiqueta de la plantilla a `app: website`, pero deja el selector como está, y aplica. ¿Qué dice el error, y qué saldría mal si Kubernetes aceptara el cambio?

Cuando termines, comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

Siguiente: [da a los Pods una dirección estable](03-services-and-networking.md).

---
translationOf: 307c2d8c64c3
title: Por qué Kubernetes
description: Qué hace un clúster por ti, cómo ejecutar uno en tu propia máquina y cómo iniciar tu primer Pod.
---

# Por qué Kubernetes

Con Docker, das instrucciones a una máquina: inicia este contenedor, detén ese otro. Si el proceso de dentro falla, el contenedor se queda detenido, a menos que hayas configurado una política de reinicio. Si la máquina falla, todo lo que hay en ella desaparece hasta que alguien se da cuenta.

Kubernetes le da la vuelta. No le dices lo que tiene que *hacer*, sino lo que debe *existir*: no «inicia tres contenedores a partir de esta imagen», sino «tiene que haber tres contenedores de esta imagen en ejecución». Esa frase es un **estado deseado**. Kubernetes lo guarda, lo compara con lo que se está ejecutando de verdad y cierra cualquier diferencia que encuentre, una y otra vez. Si un contenedor falla o una máquina desaparece, se inicia un sustituto en otro sitio. Esto es lo que se llama **autorreparación** (self-healing): no se repara nada, las piezas rotas se sustituyen.

## Las partes de un clúster

| Parte | Se ejecuta en | Qué hace |
| --- | --- | --- |
| Servidor de API | Plano de control | La puerta de entrada. `kubectl` y todas las demás partes hablan con él |
| etcd | Plano de control | Una base de datos que guarda el estado deseado |
| Scheduler | Plano de control | Elige un nodo para cada Pod nuevo |
| Gestor de controladores | Plano de control | Ejecuta los bucles que comparan y corrigen |
| kubelet | Todos los nodos | Inicia los contenedores de su nodo y los vigila |
| Entorno de ejecución de contenedores | Todos los nodos | Ejecuta los contenedores, como hace Docker en tu máquina |

En un portátil, todo esto cabe en una sola máquina. En producción, el plano de control suele tener tres máquinas para él solo, para que perder una no detenga el clúster.

## Un clúster en tu máquina

Este curso usa **kind**, abreviatura de *Kubernetes in Docker*. Ejecuta un clúster completo dentro de un contenedor de Docker, y se tira tan rápido como se crea. Instala dos programas: [kubectl](https://kubernetes.io/docs/tasks/tools/), el cliente de línea de comandos para cualquier clúster de Kubernetes, y el propio [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation). Después, con Docker en ejecución:

```bash
kind create cluster
```

kind inicia un contenedor llamado `kind-control-plane` y configura `kubectl` para que hable con él. La primera vez tarda unos minutos, porque descarga la imagen del nodo. Comprueba que el clúster responde:

```console
$ kubectl get nodes
NAME                 STATUS   ROLES           AGE   VERSION
kind-control-plane   Ready    control-plane   95s   v1.37.0
```

Un solo nodo basta para aprender: ejecuta el plano de control y también tus aplicaciones.

> [!NOTE]
> minikube, k3d y la opción de Kubernetes en los ajustes de Docker Desktop también te dan un clúster local. Se diferencian en cómo se crea el clúster, no en cómo se usa: los comandos `kubectl` de este curso funcionan igual en todos ellos.

## Tu primer Pod

Kubernetes no ejecuta contenedores sueltos. Lo más pequeño que ejecuta es un **Pod**: un contenedor, o unos pocos que van estrechamente unidos y comparten una dirección de red. Lo describes en un archivo YAML llamado **manifiesto**:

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

`apiVersion` y `kind` dicen qué tipo de objeto es, `metadata` le da un nombre y `spec` describe el estado deseado. Todos los manifiestos tienen estas cuatro partes. Envíalo al clúster:

```console
$ kubectl apply --filename pod.yaml
pod/hello created
$ kubectl get pods
NAME    READY   STATUS    RESTARTS   AGE
hello   1/1     Running   0          72s
```

`apply` significa «haz que el clúster coincida con este archivo»: crea lo que falta y cambia lo que es distinto, así que puedes volver a ejecutarlo después de cada cambio. La forma corta de `--filename` es `-f`. Si el estado todavía dice `ContainerCreating`, la imagen se está descargando; vuelve a preguntar dentro de un momento.

## Hablar con el clúster

Todos los comandos `kubectl` tienen la misma forma: un verbo, un tipo de objeto y, a menudo, un nombre.

```bash
kubectl get pods --output wide     # list, with each Pod's node and IP address
kubectl describe pod hello         # every detail, and the recent events
kubectl logs hello                 # what the container printed
kubectl exec hello -- nginx -v     # run a command inside the container
```

Todo lo que va después de `--` es el comando que se ejecuta en el contenedor, no una opción de `kubectl`. Cuando un Pod no arranca, mira primero `describe`. Los eventos del final cuentan su historia:

```text
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  73s   default-scheduler  Successfully assigned default/hello to kind-control-plane
  Normal  Pulling    73s   kubelet            spec.containers{nginx}: Pulling image "nginx:alpine"
  ...
  Normal  Started    37s   kubelet            spec.containers{nginx}: Container started
```

Puedes ver las partes del clúster en acción: el scheduler eligió un nodo y, después, el kubelet de ese nodo descargó la imagen e inició el contenedor.

## Un Pod solo no se repara

```console
$ kubectl delete pod hello
pod "hello" deleted from default namespace
$ kubectl get pods
No resources found in default namespace.
```

Nada lo trae de vuelta. El kubelet reinicia un contenedor que falla dentro de un Pod, pero cuando se elimina el propio Pod, o falla su nodo, nadie crea uno nuevo. Para eso, un Pod necesita un propietario que lo vigile.

## Pruébalo tú

1. Aplica `pod.yaml` otra vez y ejecuta `kubectl get pods --output wide`. ¿En qué nodo está el Pod y qué dirección IP ha recibido?
2. Copia `pod.yaml` en `pod2.yaml`, cambia `name: hello` por `name: hello2` en la copia y aplícala. ¿Cuántos Pods hay ahora, y por qué no se ha tocado el primero?
3. Abre una shell en el contenedor con `kubectl exec --stdin --tty hello -- sh` y ejecuta `hostname`. ¿De dónde sale ese nombre? Escribe `exit` para salir.

Cuando termines, elimina los dos Pods con `kubectl delete pod hello hello2`.

Siguiente: [mantén los Pods en ejecución con Deployments](02-deployments.md).

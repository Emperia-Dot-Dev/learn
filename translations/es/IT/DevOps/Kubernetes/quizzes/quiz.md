---
translationOf: 25b8d77caad5
title: Comprueba lo que has entendido
description: Cinco preguntas sobre clústeres, Pods y Deployments.
---

## Question 1

Has creado un Pod a partir de `pod.yaml`, sin un Deployment, y después lo has eliminado con `kubectl delete pod hello`. ¿Qué pasa a continuación?

- [ ] Kubernetes crea uno nuevo, porque los Pods se reparan solos
- [ ] El kubelet lo vuelve a iniciar en el mismo nodo
- [x] Nada: el Pod ha desaparecido hasta que vuelvas a aplicar el archivo

Explanation: El kubelet reinicia un *contenedor* que falla dentro de un Pod que todavía existe. Sustituir un Pod que se ha eliminado, o que se ha perdido con su nodo, es tarea de un controlador, como el ReplicaSet que hay detrás de un Deployment. Un Pod suelto no tiene un propietario así.

## Question 2

¿Cuáles de estas partes pertenecen al plano de control?

- [x] El servidor de API
- [x] El scheduler
- [x] etcd
- [ ] El kubelet
- [ ] El entorno de ejecución de contenedores

Explanation: El plano de control guarda el estado deseado (etcd), recibe todas las solicitudes (el servidor de API) y decide dónde se ejecutan los Pods (el scheduler). El kubelet y el entorno de ejecución de contenedores se ejecutan en todos los nodos, donde inician y vigilan los contenedores.

## Question 3

¿Cómo encuentra un ReplicaSet los Pods de los que es responsable?

- [ ] Por el principio de sus nombres
- [x] Por sus etiquetas, que deben coincidir con su selector
- [ ] Por el nodo en el que se ejecutan

Explanation: El nombre del ReplicaSet aparece en los nombres de los Pods solo para que las personas los lean mejor. Kubernetes se guía por las etiquetas: el selector `app: web` significa «los Pods con la etiqueta `app: web`». Por eso, además, el selector debe coincidir con las etiquetas de la plantilla.

## Question 4

Ejecutas `kubectl scale deployment web --replicas=5`, pero `deployment.yaml` todavía dice `replicas: 3`. ¿Qué pasa en el siguiente `kubectl apply --filename deployment.yaml`?

- [ ] Nada: el clúster mantiene 5 Pods, porque gana el último comando
- [x] El Deployment vuelve a 3 Pods
- [ ] kubectl rechaza el archivo, porque no coincide con el clúster

Explanation: `apply` hace que el clúster coincida con el archivo, y el archivo dice 3. Cambia primero el archivo y nunca tendrás que acordarte de qué se cambió a mano.

## Question 5

Aplicas una etiqueta de imagen nueva que no existe. ¿Qué afirmaciones son ciertas?

- [x] Los Pods nuevos muestran `ErrImagePull` o `ImagePullBackOff`
- [x] La mayoría de los Pods antiguos siguen en ejecución y respondiendo solicitudes
- [ ] Kubernetes detiene primero todos los Pods antiguos, así que la aplicación deja de funcionar
- [x] `kubectl rollout undo deployment/web` vuelve a la versión anterior

Explanation: Una actualización progresiva sustituye los Pods unos pocos cada vez, y solo retira los antiguos mientras haya suficientes Pods disponibles. Cuando los Pods nuevos no llegan a arrancar, la actualización se detiene a medias y la versión antigua sigue atendiendo. Después de un `undo`, pon también en el archivo la versión que funciona.

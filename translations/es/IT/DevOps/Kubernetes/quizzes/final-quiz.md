---
translationOf: a071cc7a80e8
title: Cuestionario final
description: Actualizaciones, Services, configuración, Secrets, sondas y recursos. Termina antes las lecciones.
---

## El ReplicaSet antiguo

Después de una actualización progresiva, `kubectl get replicasets` sigue mostrando el ReplicaSet antiguo, con 0 Pods. ¿Por qué lo conserva Kubernetes?

- [ ] Es un resto que deberías eliminar a mano
- [x] Contiene la versión anterior, así que para volver atrás basta con escalarlo de nuevo
- [ ] Sigue respondiendo a los clientes que usan la versión antigua

Explanation: Un ReplicaSet con 0 Pods no ejecuta nada ni atiende a nadie. Se conserva para que `kubectl rollout undo` pueda recuperar la plantilla anterior en segundos.

## Puertos de un Service

Los contenedores escuchan en el puerto 3000. Los demás Pods deben llegar al Service por el puerto 80. ¿Qué sección `ports` es la correcta?

- [ ] Puerto del Service 3000, puerto del contenedor 80

  ```yaml
  ports:
    - port: 3000
      targetPort: 80
  ```

- [x] Puerto del Service 80, puerto del contenedor 3000

  ```yaml
  ports:
    - port: 80
      targetPort: 3000
  ```

Explanation: `port` es donde escucha el Service, y `targetPort` es donde escuchan los contenedores. Con la primera versión, los clientes tendrían que usar el puerto 3000, y el Service reenviaría a un puerto en el que no responde nada.

## Entre namespaces

Un Pod del namespace `default` necesita el Service `api` del namespace `shop`, en el puerto 80. ¿Qué direcciones funcionan?

- [x] `http://api.shop`
- [x] `http://api.shop.svc.cluster.local`
- [ ] `http://api`
- [ ] `http://localhost`

Explanation: El nombre corto `api` se busca en el namespace del propio Pod, `default`, donde no existe ese Service. Si añades el namespace, o usas el nombre completo, se encuentra. `localhost` siempre es el propio Pod.

## Un ConfigMap modificado

Un Deployment lee `WHOAMI_NAME` de un ConfigMap. Cambias el valor en el ConfigMap y lo aplicas, pero la aplicación sigue mostrando el valor antiguo. ¿Qué lo arregla?

- [ ] Aplicar el ConfigMap una segunda vez
- [x] `kubectl rollout restart deployment/web`
- [ ] Esperar un minuto, hasta que el kubelet actualice la variable

Explanation: Un proceso recibe sus variables de entorno al arrancar, así que solo los contenedores nuevos ven el valor nuevo. Esperar sirve para un ConfigMap montado como archivos, que el kubelet actualiza al cabo de un minuto más o menos, pero nunca para las variables de entorno.

## Secrets

¿Qué afirmaciones sobre los Secrets son ciertas?

- [x] Cualquiera que pueda leer el Secret puede decodificar sus valores
- [ ] Base64 hace que sea seguro hacer commit de un manifiesto de Secret en Git
- [x] Montar un Secret como archivos mantiene el valor fuera del entorno del proceso
- [ ] `kubectl describe secret` muestra los valores en texto claro

Explanation: Base64 es una codificación, y `base64 --decode` la deshace sin necesidad de ninguna clave. Por eso hay que limitar el acceso a los Secrets, y por eso los manifiestos con Secrets se quedan fuera de Git. `kubectl describe` solo muestra el tamaño de cada valor.

## Sondas y recursos

¿Qué afirmaciones son ciertas?

- [x] Una sonda de readiness que falla saca al Pod de sus Services, sin reiniciarlo
- [ ] Una sonda de liveness que falla saca al Pod de sus Services, pero nunca lo reinicia
- [x] Un Pod cuyo request de CPU no cabe en ningún nodo se queda en `Pending`
- [ ] Un contenedor que usa más memoria que su límite se ralentiza hasta que usa menos

Explanation: La readiness decide si un Pod recibe tráfico, y la liveness si su contenedor se reinicia. El scheduler coloca los Pods según sus requests, así que un request que ningún nodo puede satisfacer deja al Pod esperando. Superar el límite de CPU ralentiza un contenedor, pero superar el límite de memoria hace que se detenga a la fuerza, con el motivo `OOMKilled`.

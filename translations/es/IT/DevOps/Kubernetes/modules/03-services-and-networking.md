---
translationOf: 10b9fe7d5db5
title: Services y redes
description: Da a un grupo de Pods un nombre estable, encuéntralo por DNS y llega a él desde tu propia máquina.
---

# Services y redes

Cada Pod recibe su propia dirección IP, que puedes ver con `kubectl get pods --output wide`. Pero los Pods se sustituyen continuamente, y cada sustituto recibe una dirección nueva. Nadie quiere mantener al día una lista de direcciones: necesitas una sola dirección que no cambie.

## Un Service

Un **Service** da a un grupo de Pods un nombre y una dirección IP estables, y reparte las conexiones entre ellos. Encuentra sus Pods con un selector de etiquetas, igual que el ReplicaSet:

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

`port` es donde escucha el Service, y `targetPort` es el puerto de los contenedores a los que reenvía. A menudo coinciden, pero no tienen por qué. Aplica el archivo y muestra los Services:

```console
$ kubectl get services
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes   ClusterIP   10.96.0.1      <none>        443/TCP   7m37s
web          ClusterIP   10.96.237.27   <none>        80/TCP    0s
```

`ClusterIP` es el tipo predeterminado: una dirección que solo funciona dentro del clúster. El Service `kubernetes` es el propio servidor de API. Detrás del Service, Kubernetes mantiene una lista de los Pods coincidentes que están listos para recibir tráfico, y la actualiza cada vez que un Pod llega o se va. `kubectl get endpointslices --selector kubernetes.io/service-name=web` muestra esa lista.

## Encontrar un Service por su nombre

Dentro del clúster, cada Service tiene un nombre DNS. Para probarlo, inicia un Pod temporal con una shell:

```bash
kubectl run client --rm --stdin --tty --image=busybox:1.37 --restart=Never -- sh
```

`kubectl run` crea un solo Pod, igual que `docker run` crea un contenedor. `--rm` lo elimina cuando sales, `--stdin --tty` lo conecta a tu terminal y `--restart=Never` impide que Kubernetes lo reinicie. Antes, kubectl avisa de que la sesión queda registrada en los logs del contenedor; es lo esperado. Después, pregunta al Service unas cuantas veces:

```console
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-mszp9
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-lmwpc
```

El nombre `web` lleva al Service, y cada conexión nueva puede acabar en un Pod distinto. Quita `| head -1` para ver la respuesta completa. Escribe `exit` cuando termines, y el Pod se elimina. El nombre corto funciona desde los Pods del mismo namespace. El nombre completo es `web.default.svc.cluster.local`: el Service, su namespace y una terminación fija. Es la misma idea que los nombres de servicio de Docker Compose, con balanceo de carga entre las copias.

## Llegar al clúster desde tu máquina

Una IP de clúster no funciona fuera del clúster. Hay varias formas de llegar a un Service desde tu propio navegador o con `curl`. El **reenvío de puertos** (port forwarding) conecta un puerto de tu máquina con el Service mientras el comando esté en ejecución:

```console
$ kubectl port-forward service/web 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
```

Abre <http://localhost:8080>, o ejecuta `curl http://localhost:8080` en una segunda terminal. Igual que con `--publish` en Docker, tu puerto va primero. Pulsa Ctrl+C para detenerlo. El reenvío de puertos elige un Pod y le envía todo, así que el nombre de host de la respuesta no cambia. Es una herramienta para depurar, no la forma en que los usuarios llegan a una aplicación.

Un Service de tipo **NodePort** abre el mismo puerto en todos los nodos, en el rango de 30000 a 32767, y lo reenvía a los Pods:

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

Después de un `apply`, `kubectl get service web` muestra el puerto como `80:30080/TCP`. En un clúster real, ahora usarías la dirección de cualquier nodo. Con kind, el nodo es un contenedor de Docker cuyos puertos no están publicados en tu máquina, así que pregunta desde dentro de él: `docker exec kind-control-plane curl -s http://localhost:30080`.

Para abrir los puertos de los nodos en tu navegador, kind tiene que publicarlos al crear el clúster, con [asignaciones de puertos adicionales](https://kind.sigs.k8s.io/docs/user/configuration/#extra-port-mappings). En un proveedor de nube, un Service de tipo **LoadBalancer** recibe un balanceador de carga real, con una dirección pública, delante de los nodos. kind no tiene ninguna nube a la que pedírselo, así que su `EXTERNAL-IP` se queda en `<pending>`.

## Un vistazo rápido a Ingress

Un sitio web suele tener una sola entrada pública que envía cada solicitud al Service adecuado, según el nombre de host o la ruta. En Kubernetes, esas reglas son un **Ingress**:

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

Un Ingress es solo una lista de reglas. Un **controlador de Ingress**, un servidor web que se ejecuta en el clúster, las lee y se encarga del enrutamiento. kind no instala ninguno, así que allí este archivo no tiene ningún efecto. Los clústeres en la nube, y algunos locales como k3s, traen un controlador.

> [!NOTE]
> La API de Ingress está congelada. Sigue funcionando, pero las novedades van a su sucesora, la [Gateway API](https://gateway-api.sigs.k8s.io/). Te encontrarás las dos en clústeres reales.

## Pruébalo tú

1. Pon `replicas: 1` en `deployment.yaml`, aplícalo y pregunta al Service unas cuantas veces desde el Pod cliente. ¿Qué cambia? Vuelve a poner 5 después.
2. Cambia `targetPort` a `8080` en `service.yaml` y aplícalo. ¿Qué dice ahora `wget`, y por qué? Deshaz el cambio.
3. Aplica `ingress.yaml` y ejecuta `kubectl get ingress`. ¿Por qué está vacía la columna `ADDRESS`?

Siguiente: [configura la aplicación sin reconstruirla](04-configuration-and-secrets.md).

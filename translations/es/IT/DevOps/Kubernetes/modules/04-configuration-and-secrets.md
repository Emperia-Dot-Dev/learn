---
translationOf: 3907929a3eaf
title: Configuración y Secrets
description: Pasa ajustes y contraseñas a los contenedores como variables de entorno o como archivos, sin reconstruir la imagen.
---

# Configuración y Secrets

La misma imagen debería ejecutarse en desarrollo, en pruebas y en producción. Lo que cambia de un entorno a otro es la configuración: un nombre, una dirección, una contraseña. Con Docker, los pasabas con `--env`. En Kubernetes, los guardas en el clúster como **ConfigMaps** y **Secrets**, y los Pods hacen referencia a ellos.

## Un ConfigMap

Un ConfigMap es un conjunto de claves y valores. Un valor puede ser una palabra corta o un archivo entero:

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

El `|` empieza un bloque de texto que conserva sus saltos de línea, y así es como se escribe un archivo dentro de YAML. Aplícalo y vuelve a leerlo con `kubectl describe configmap web-config`.

## Como variables de entorno

`whoami` lee una variable llamada `WHOAMI_NAME` y la incluye en su respuesta. Añade una sección `env` al contenedor en `deployment.yaml`, debajo de `ports`:

```yaml title="deployment.yaml"
          env:
            - name: WHOAMI_NAME
              valueFrom:
                configMapKeyRef:
                  name: web-config
                  key: name
```

Aplícalo. La plantilla ha cambiado, así que el Deployment despliega Pods nuevos. Después pregunta desde una shell cliente, como en la lección anterior:

```console
/ # wget -qO- http://web | head -2
Name: blue
Hostname: web-ff87bcc6b-r5lgl
```

Ahora cambia `blue` por `green` en `configmap.yaml`, aplícalo y vuelve a preguntar. La respuesta sigue diciendo `blue`. Un proceso recibe sus variables de entorno al arrancar, y estos contenedores arrancaron antes del cambio. `kubectl rollout restart deployment/web` sustituye los Pods, unos pocos cada vez como en cualquier actualización progresiva, y entonces la respuesta dice `green`. Un cambio en un ConfigMap nunca llega por sí solo a las variables de entorno.

## Como archivos

Las aplicaciones que leen un archivo de configuración también pueden recibirlo de un ConfigMap. Monta el ConfigMap como volumen, y cada clave se convierte en un archivo. Este pequeño Pod muestra lo que encuentra:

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

Aplícalo, espera unos segundos y lee lo que ha mostrado:

```console
$ kubectl logs config-check
name
settings.json
{"theme": "dark", "pageSize": 20}
```

`volumes` dice de dónde vienen los datos, y `volumeMounts` dice dónde aparecen en el contenedor. A diferencia de las variables de entorno, los archivos montados se actualizan cuando cambia el ConfigMap, con un retraso de un minuto más o menos. Aun así, la aplicación tiene que volver a leer el archivo para darse cuenta.

## Secrets

Un **Secret** funciona como un ConfigMap, pero está pensado para contraseñas, tokens y claves. Crea uno desde la línea de comandos y mira lo que se guarda:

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
> Base64 es una codificación, no un cifrado: cualquiera que pueda leer el Secret puede leer el valor. De forma predeterminada, los Secrets ni siquiera se cifran en la base de datos del clúster. Nunca hagas commit de un manifiesto de Secret en Git, y da permiso para leer Secrets al menor número posible de personas y programas. Cualquiera que pueda crear Pods en un namespace puede leer sus Secrets a través de ellos.

Lo que aportan los Secrets es separación: se guardan aparte de la configuración normal, `kubectl describe` no muestra sus valores, y el acceso a ellos se puede controlar por separado. Un contenedor hace referencia a un Secret igual que a un ConfigMap. Añade esto debajo de `WHOAMI_NAME`, en la misma lista `env`:

```yaml title="deployment.yaml"
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: token
```

Entonces `kubectl describe pod` muestra `API_TOKEN: <set to the key 'token' in secret 'web-secret'>`, nunca el valor. Montar un Secret como archivos es todavía más seguro, con `secret: {secretName: web-secret}` en lugar de la parte `configMap` de un volumen. Las variables de entorno acaban en los informes de fallos, y en los logs de los programas que muestran su entorno. Los archivos de un Secret se guardan en memoria y nunca se escriben en el disco del nodo.

## Pruébalo tú

1. Con un valor real, `--from-literal` lo deja en el historial de tu shell. Escribe el token en un archivo con `printf 'example-token' > token.txt` y ejecuta `kubectl create secret generic web-secret-2 --from-file=token=token.txt`. Compara los dos Secrets. ¿Por qué serían distintos si usaras `echo` en lugar de `printf`?
2. Cambia `config-check.yaml` para que monte `web-secret` en lugar del ConfigMap, y muestra `/etc/web/token`. Elimina el Pod `config-check` antiguo antes de aplicarlo.
3. Elimina el ConfigMap y ejecuta `kubectl rollout restart deployment/web`. ¿Qué estado muestran los Pods nuevos, y por qué siguen en ejecución los antiguos? Vuelve a aplicar `configmap.yaml` para recuperarte.

Siguiente: [comprobaciones de salud, recursos y namespaces](05-health-resources-and-namespaces.md).

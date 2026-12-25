---
translationOf: ea6cb69b2491
title: Fundamentos de Kubernetes
description: Ejecuta contenedores en un clúster que los mantiene en marcha, los escala y los actualiza sin interrupciones.
duration: 4 horas
tags:
  - Kubernetes
  - Contenedores
  - DevOps
objectives:
  - Explicar qué hace un clúster por ti y para qué sirven el plano de control y los nodos
  - Ejecutar una aplicación con un Deployment y, después, escalarla, actualizarla y volver a la versión anterior
  - Conectar los Pods entre sí y con tu máquina mediante Services
  - Configurar una aplicación con ConfigMaps, Secrets, comprobaciones de salud y límites de recursos
prerequisites:
  - El curso Fundamentos de Docker, o experiencia ejecutando contenedores
  - Docker Desktop, o Docker Engine en Linux
  - Manejo básico de una terminal
---

# Fundamentos de Kubernetes

Con Docker es fácil ejecutar un contenedor en una máquina. Ejecutar una aplicación de verdad exige más: varias copias, para que un fallo no la tumbe; actualizaciones sin interrupciones; y alguien que reinicie el proceso cuando se cae en plena noche.

Kubernetes es ese alguien. Describes el resultado que quieres, por ejemplo «tres copias de esta imagen, accesibles con el nombre `web`», y Kubernetes trabaja sin descanso para que el clúster coincida con esa descripción, tanto si el clúster tiene una máquina como si tiene cientos.

## Cómo funciona este curso

Cada lección se apoya en la anterior, así que léelas en orden. A partir de la segunda, todas usan la misma pequeña aplicación web, y cada paso es algo que escribes en tu propia terminal. No necesitas una cuenta en la nube: la primera lección inicia un clúster en tu máquina, dentro de Docker. Si las imágenes, los contenedores y los puertos son nuevos para ti, haz antes [Fundamentos de Docker](../Docker/course.md).

| Parte | Qué harás |
| --- | --- |
| [Por qué Kubernetes](modules/01-why-kubernetes.md) | Iniciar un clúster local y ejecutar tu primer Pod |
| [Deployments](modules/02-deployments.md) | Mantener varias copias en ejecución, escalarlas, actualizarlas y volver atrás |
| [Services y redes](modules/03-services-and-networking.md) | Dar a los Pods un nombre estable y llegar a ellos desde tu máquina |
| [Configuración y Secrets](modules/04-configuration-and-secrets.md) | Pasar ajustes y contraseñas a los contenedores sin reconstruir la imagen |
| [Salud, recursos y namespaces](modules/05-health-resources-and-namespaces.md) | Dejar que el clúster detecte fallos, reparta su capacidad y mantenga separadas las aplicaciones |

Después de la segunda lección hay un cuestionario breve, y un cuestionario final cierra el curso.

> [!NOTE]
> Los ejemplos se probaron con Kubernetes 1.37 sobre kind 0.33, y con kubectl 1.37 y 1.38. Las versiones posteriores se comportan igual, aunque parte de la salida puede verse un poco distinta.

## La visión general

Un **clúster** de Kubernetes es un grupo de máquinas, llamadas **nodos**, dirigido por un **plano de control**. Nunca inicias sesión en un nodo para arrancar un contenedor. Envías una descripción de lo que quieres al **servidor de API** del plano de control, con el comando `kubectl`, y el clúster se encarga del resto.

```mermaid
flowchart LR
    You["Tú, con kubectl"] --> API
    subgraph CP["Plano de control"]
        API["Servidor de API"] <--> Store[("etcd")]
        Scheduler --> API
        Controllers["Controladores"] --> API
    end
    subgraph N1["Nodo"]
        K1["kubelet"] --> P1["Pods"]
    end
    subgraph N2["Nodo"]
        K2["kubelet"] --> P2["Pods"]
    end
    API <--> K1
    API <--> K2
```

El servidor de API guarda tu descripción en **etcd**, una pequeña base de datos. El **scheduler** elige un nodo para cada Pod nuevo. En ese nodo, el **kubelet** hace que se inicien los contenedores e informa del resultado. Los **controladores** vigilan todo el tiempo y, en cuanto lo que se está ejecutando difiere de lo que pediste, corrigen la diferencia.

Ese bucle de comparar y corregir es la idea sobre la que se construye el resto del curso.

---
translationOf: aff5eb284798
title: Fundamentos de Terraform
description: Describe tu infraestructura en código, revisa cada cambio antes de que ocurra y reconstrúyela siempre de la misma manera.
duration: 4 horas
tags:
  - Terraform
  - Infraestructura como código
  - DevOps
objectives:
  - Explicar qué es la infraestructura como código, y por qué es seguro volver a ejecutar una herramienta declarativa
  - Crear, cambiar y destruir recursos reales con init, plan, apply y destroy
  - Leer un plan, y saber qué es el archivo de estado y cómo protegerlo
  - Reutilizar código con variables y módulos, y compartir el estado con un equipo de forma segura
prerequisites:
  - Manejo básico de una terminal
  - El curso Fundamentos de Docker, o una experiencia equivalente
  - Docker Desktop, o Docker Engine en Linux
---

# Fundamentos de Terraform

Casi toda la infraestructura empieza con alguien haciendo clic en una consola web. Funciona, hasta que necesitas montar lo mismo por segunda vez, o alguien pregunta qué cambió el martes pasado. Nadie recuerda qué casillas se marcaron.

Terraform te permite **poner por escrito** la infraestructura que quieres, en archivos de texto normales. Te muestra lo que está a punto de cambiar, hace el cambio y recuerda lo que ha creado. Los archivos van a Git como cualquier otro código, así que cada cambio se puede revisar, repetir y deshacer.

## Cómo funciona este curso

Lee las lecciones en orden. Cada una se apoya en la anterior y termina con algo para probar. No necesitas una cuenta en la nube: Terraform creará imágenes y contenedores reales en el Docker de tu máquina. Lo que aprendas te servirá en cualquier nube, porque solo cambian los nombres de los recursos. Si los contenedores son nuevos para ti, haz antes [Fundamentos de Docker](../Docker/course.md).

| Parte | Qué harás |
| --- | --- |
| [Infraestructura como código](modules/01-infrastructure-as-code.md) | Instalar Terraform y crear tus primeros recursos |
| [Recursos, proveedores y estado](modules/02-resources-providers-and-state.md) | Leer un plan y entender lo que recuerda Terraform |
| [Variables y valores de salida](modules/03-variables-and-outputs.md) | Dar entradas a una configuración y mantener las contraseñas fuera de ella |
| [Muchas copias y módulos](modules/04-many-copies-and-modules.md) | Empaquetar el código una vez y reutilizarlo |
| [Trabajar en equipo](modules/05-working-in-a-team.md) | Compartir el estado de forma segura y comprobar cada cambio automáticamente |

## La visión general

Escribes la **configuración** en archivos `.tf`. Terraform la compara con su **estado**, el registro de lo que creó la última vez, y calcula un plan. Los **proveedores** (providers) son plugins que convierten el plan en llamadas a una API real: Docker en este curso, pero igual podrían ser AWS, Azure, Kubernetes o GitHub.

```mermaid
flowchart LR
    Code["Archivos .tf"] --> Terraform
    State[("Estado")] <--> Terraform
    Terraform --> Provider["Plugin del proveedor"]
    Provider --> API["API: Docker, AWS, GitHub..."]
```

> [!TIP]
> Comprueba que Docker está listo antes de empezar. `docker version` debería mostrar una sección *Client* y otra *Server*.

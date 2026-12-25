---
translationOf: 2e9b4d030511
title: Fundamentos de Ansible
description: Describe en archivos de texto cómo deben estar configurados tus servidores, y deja que Ansible lleve cada máquina a ese estado por SSH.
duration: 4 horas
tags:
  - Ansible
  - Gestión de la configuración
  - Automatización
  - DevOps
objectives:
  - Explicar qué es la gestión de la configuración, y por qué Ansible solo necesita SSH y Python en un servidor
  - Ejecutar comandos ad hoc y escribir playbooks que se puedan volver a ejecutar una y otra vez sin riesgo
  - Adaptar un playbook a muchas máquinas con variables, facts, plantillas, condicionales y bucles
  - Organizar un proyecto en roles, usar colecciones y cifrar sus secretos con Ansible Vault
prerequisites:
  - Manejo básico de una terminal y de SSH
  - Docker y Docker Compose, para ejecutar las máquinas de práctica
---

# Fundamentos de Ansible

Configurar un servidor a mano es una lista de pequeños pasos: instalar un paquete, editar un archivo, crear un usuario, iniciar un servicio. Configurar diez servidores exactamente de la misma manera, y volver a hacerlo un año después cuando nadie recuerda los pasos, es donde las cosas salen mal.

Ansible sustituye esos pasos por archivos que describen el resultado que quieres. Se conecta a cada máquina por SSH, compara lo que hay con lo que has descrito y cambia solo lo que es distinto. Los archivos van a Git, junto a tu código, y siguen siendo fieles a la realidad porque son ellos los que configuran los servidores.

## Cómo funciona este curso

La primera vez, lee las lecciones en orden. Vas a gestionar tres pequeñas máquinas de práctica que se ejecutan en Docker en tu propio equipo, así que puedes romper cosas sin consecuencias. Si Docker es nuevo para ti, haz antes [Fundamentos de Docker](../Docker/course.md).

| Parte | Qué harás |
| --- | --- |
| [Introducción](modules/01-introduction.md) | Iniciar las máquinas de práctica y ejecutar tus primeros comandos en todas a la vez |
| [Playbooks](modules/02-playbooks.md) | Configurar un servidor web con un playbook que se puede ejecutar tantas veces como quieras |
| [Variables y plantillas](modules/03-variables-and-templates.md) | Hacer que un solo playbook sirva para muchas máquinas |
| [Roles y colecciones](modules/04-roles-and-collections.md) | Dividir un proyecto en partes reutilizables e instalar módulos escritos por otras personas |
| [Secretos y estructura del proyecto](modules/05-secrets-and-layout.md) | Cifrar contraseñas con Ansible Vault y organizar un proyecto real |

Las máquinas de práctica se describen en un solo archivo, [compose.yaml](compose.yaml). La primera lección muestra cómo iniciarlas.

## La visión general

Trabajas en el **nodo de control**, la máquina en la que está instalado Ansible. Este lee dos tipos de archivos: un **inventario**, que enumera las máquinas que hay que gestionar, y los **playbooks**, que dicen cómo deben quedar esas máquinas. Después se conecta por SSH a cada **nodo gestionado** y hace allí el trabajo.

```mermaid
flowchart LR
    subgraph control["Nodo de control"]
        inventory["Inventario: qué máquinas"]
        playbook["Playbooks: cómo deben quedar"]
    end
    control -- SSH --> web1
    control -- SSH --> web2
    control -- SSH --> db1
```

No hace falta instalar nada de antemano en los nodos gestionados, salvo un servidor SSH y Python, que la mayoría de los servidores Linux ya tienen.

> [!NOTE]
> Todos los comandos de este curso se probaron con ansible-core 2.22. Con otra versión, la salida puede verse un poco distinta.

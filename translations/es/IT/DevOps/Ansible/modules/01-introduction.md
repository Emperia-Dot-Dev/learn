---
translationOf: a7812f145301
title: Introducción a Ansible
description: Qué es la gestión de la configuración, cómo funciona Ansible sin agente y tus primeros comandos en tres máquinas de práctica.
---

# Introducción a Ansible

Un script de shell es lo primero que escribe casi todo el mundo para configurar servidores. Funciona la primera vez. Ejecútalo de nuevo y añade la misma línea a un archivo por segunda vez, falla porque un usuario ya existe o reinicia un servicio para nada.

Las herramientas de **gestión de la configuración** funcionan de otra manera. Describes el resultado, por ejemplo «nginx está instalado y en ejecución». La herramienta revisa cada máquina y solo actúa donde la máquina no coincide. Eso hace que sea seguro ejecutarla tantas veces como quieras, en tantas máquinas como quieras.

## Cómo funciona Ansible

Ansible se ejecuta en una máquina, el **nodo de control**, y se ocupa de los **nodos gestionados**. En cada paso, se conecta a un nodo por SSH, copia en él un pequeño programa de Python llamado **módulo**, lo ejecuta y lo vuelve a borrar. Ninguna parte de Ansible se queda en ejecución en los nodos: no hay ningún agente que instalar, actualizar o vigilar, y por eso se dice que Ansible es *agentless* (sin agente). Cualquier máquina a la que puedas llegar por SSH, y que tenga Python 3, se puede gestionar de inmediato.

## Instalar Ansible

El nodo de control debe usar Linux o macOS; en Windows, usa WSL. Ansible es un paquete de Python, y [pipx](https://pipx.pypa.io/stable/) lo instala en un lugar propio:

```bash
pipx install --include-deps ansible   # the engine and a large set of collections
pipx install ansible-core             # the engine and its built-in modules only
```

Para este curso no necesitas ninguno de los dos: el laboratorio de práctica tiene un nodo de control con ansible-core ya instalado.

## Tus máquinas de práctica

Crea una carpeta llamada `ansible-lab`, descarga en ella [compose.yaml](../compose.yaml) e inicia el laboratorio desde esa carpeta:

```bash
docker compose up --detach --build
```

El primer arranque tarda uno o dos minutos, mientras Docker construye las imágenes. Después tienes cuatro contenedores:

| Contenedor | Qué es |
| --- | --- |
| `control` | El nodo de control, con ansible-core 2.22 |
| `web1`, `web2` | Nodos gestionados que se convertirán en servidores web, en los puertos 8080 y 8081 |
| `db1` | Un tercer nodo gestionado |

Los nodos gestionados ejecutan Debian 13 con un servidor SSH, Python y un usuario llamado `ansible` que puede usar `sudo`, como un servidor recién creado en la nube. Cuando arranca el nodo de control, crea una clave SSH y entrega la clave pública a los demás. Ansible inicia sesión de verdad por SSH, como haría con servidores reales, y en tu propio equipo solo necesitas Docker.

Abre una shell en el nodo de control. Tu carpeta `ansible-lab` es su carpeta actual, `/ansible`, así que puedes editar los archivos con tu editor habitual y ejecutar Ansible en esta shell:

```bash
docker compose exec control bash
```

## Un inventario

La lista de máquinas que hay que gestionar es el **inventario**. Crea dos archivos en `ansible-lab`:

```ini title="inventory.ini"
[web]
web1
web2

[db]
db1
```

```ini title="ansible.cfg"
[defaults]
inventory = inventory.ini
remote_user = ansible
interpreter_python = /usr/bin/python3
```

Los nombres entre corchetes son **grupos**, y además cada host pertenece al grupo `all`. `ansible.cfg` te ahorra escribir las mismas opciones cada vez: dónde está el inventario, con qué usuario iniciar sesión y dónde está Python en los nodos. Sin la última línea, Ansible encuentra Python por sí solo, pero avisa de que ha tenido que adivinarlo.

## Comandos ad hoc

Comprueba que Ansible llega a todas las máquinas:

```console
$ ansible all --module-name ansible.builtin.ping
web1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
...
```

`all` es el **patrón**: los hosts o grupos sobre los que trabajar. `--module-name` (`-m`) elige el módulo. Esto no es el ping de red: inicia sesión, ejecuta Python y responde `pong`, lo que demuestra que toda la cadena funciona. El nombre completo indica que `ping` pertenece a `ansible.builtin`, los módulos que vienen con Ansible. El nombre corto también funciona, pero los nombres completos nunca son ambiguos.

Sin módulo, Ansible ejecuta el comando que le pasas con `--args` (`-a`):

```console
$ ansible all --args "hostname"
web1 | CHANGED | rc=0 >>
web1
...
```

Ahora instala un paquete pequeño en los servidores web:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"
```

Falla con `Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)`, porque el usuario `ansible` no es root. Añade `--become` (`-b`) para ejecutar el módulo a través de `sudo`, y cada host informa `CHANGED`:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true" --become
```

Ejecuta otra vez el mismo comando. Esta vez cada host responde `SUCCESS` con `"changed": false`: el módulo ha visto que `tree` ya estaba instalado y no ha hecho nada. Obtener el mismo resultado sin importar cuántas veces ejecutes algo se llama **idempotencia**, y es lo que hace que sea seguro volver a ejecutar Ansible.

> [!NOTE]
> Inicia sesión como un usuario normal y conviértete en root solo para los pasos que lo necesiten. Es el principio de mínimo privilegio: un paso que se ejecuta sin `--become` no puede dañar el sistema por error.

## Pruébalo tú

1. Ejecuta `uptime` solo en `db1` y después en todos los hosts excepto `db1`. El patrón del segundo es `'all:!db1'`, entre comillas simples para que la shell no toque el `!`.
2. Quita `tree` de los servidores web con `state=absent`. Ejecuta el comando dos veces. ¿Qué informa Ansible cada vez, y por qué?
3. Pon un `#` delante de `remote_user` en `ansible.cfg` y vuelve a hacer ping a `db1`. ¿Con qué usuario inicia sesión Ansible ahora, y por qué falla?

Siguiente: [playbooks](02-playbooks.md).

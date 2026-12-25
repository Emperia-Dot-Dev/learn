---
translationOf: 1af27a5051fe
title: Roles y colecciones
description: Divide un proyecto en roles reutilizables e instala desde Ansible Galaxy módulos escritos por otras personas.
---

# Roles y colecciones

Tu proyecto ya tiene dos playbooks, una plantilla, un archivo de configuración y variables. A medida que crece, los playbooks largos se vuelven difíciles de leer, y no puedes reutilizar sus partes en otro proyecto. Los **roles** resuelven los dos problemas.

## Qué es un rol

Un rol es una carpeta con una estructura fija. Como Ansible sabe dónde está cada cosa dentro de ella, las tareas pueden referirse a los archivos del rol solo por su nombre. `ansible-galaxy` crea la estructura por ti:

```console
$ ansible-galaxy role init roles/webserver
- Role roles/webserver was created successfully
$ ansible-galaxy role init roles/common
- Role roles/common was created successfully
```

Cada rol recibe varias carpetas. Estas son las que vas a usar:

```text
roles/webserver/
├── defaults/main.yml      default values of the role's variables
├── files/                 files to copy as they are
├── handlers/main.yml      the role's handlers
├── tasks/main.yml         the role's tasks
└── templates/             Jinja2 templates
```

Las demás (`meta`, `tests`, `vars` y un `README.md`) pueden quedarse como están.

## Lleva el servidor web a un rol

1. Mueve `files/site.conf` a `roles/webserver/files/`, y `templates/index.html.j2` a `roles/webserver/templates/`.
2. Pon las tareas de `webservers.yml` en `roles/webserver/tasks/main.yml`, y su handler en `roles/webserver/handlers/main.yml`. Los dos archivos son listas simples que empiezan en el margen izquierdo, sin `tasks:` ni `handlers:` delante.
3. En las tareas, acorta las rutas: `src: site.conf` y `src: index.html.j2`. Un rol las encuentra en sus propias carpetas.
4. Da un valor predeterminado a la variable del rol, para que el rol funcione incluso donde nadie la define:

```yaml title="roles/webserver/defaults/main.yml"
greeting: Hello
```

Los valores predeterminados tienen la prioridad más baja de todas las variables. Tus `group_vars` y `host_vars` siguen ganando.

Haz lo mismo con las cuentas del equipo: la tarea de `users.yml` va a `roles/common/tasks/main.yml`, con `team: []` en `roles/common/defaults/main.yml`. Después sustituye los dos playbooks por uno que diga qué roles recibe cada grupo:

```yaml title="site.yml"
- name: Apply the basics to every server
  hosts: all
  become: true
  roles:
    - common

- name: Set up the web servers
  hosts: web
  become: true
  roles:
    - webserver
```

Borra `webservers.yml` y `users.yml`, y ejecuta `ansible-playbook site.yml`. Ahora las tareas muestran el rol del que vienen, como en `TASK [webserver : Configure the site]`, y el resumen dice `changed=0`. Los servidores ya estaban en el estado que describiste, y llevar la descripción a roles no lo ha cambiado. Es una buena forma de comprobar una reorganización.

## Colecciones

ansible-core trae los módulos de `ansible.builtin`: archivos, paquetes, servicios, usuarios y cosas parecidas. Los módulos para todo lo demás, desde proveedores de nube y bases de datos hasta dispositivos de red, se publican en **colecciones** en [Ansible Galaxy](https://galaxy.ansible.com/). `community.general` es una de las más grandes.

Enumera en un archivo las colecciones que necesita un proyecto, con sus versiones, para que todo el mundo instale las mismas:

```yaml title="requirements.yml"
collections:
  - name: community.general
    version: 14.1.0
```

```console
$ ansible-galaxy collection install -r requirements.yml
...
community.general:14.1.0 was installed successfully
```

`-r` es la forma corta de `--requirements-file`. Las colecciones van a `~/.ansible/collections` en el nodo de control. Si vuelves a crear el contenedor de control, ejecuta otra vez el comando: para eso precisamente sirve `requirements.yml`.

Cada módulo también tiene su documentación en el nodo de control. `ansible-doc community.general.timezone` describe el módulo que fija la zona horaria de un servidor. Añade al final del rol `common` una tarea que lo use, para que los logs de todos tus servidores usen el mismo reloj:

```yaml title="roles/common/tasks/main.yml"
- name: Use the same time zone on every server
  community.general.timezone:
    name: "{{ server_timezone }}"
```

Añade `server_timezone: Etc/UTC` a `roles/common/defaults/main.yml` y vuelve a ejecutar `site.yml`. Sin la colección, Ansible se detendría con `couldn't resolve module/action 'community.general.timezone'`.

> [!TIP]
> Galaxy también aloja roles escritos por otras personas. Antes de usar uno, lee sus tareas: se ejecuta con los mismos privilegios que tu propio código.

## Pruébalo tú

1. Ejecuta `ansible-galaxy collection list`. ¿Qué colección ha instalado Ansible sin que se lo pidieras, y por qué?
2. Pon tu propia zona horaria en `server_timezone` en `group_vars/all.yml`, por ejemplo `Europe/Paris`, ejecuta `site.yml` y compruébalo con `ansible all -a date`.
3. Ejecuta `ansible-doc --list community.general | wc -l`. ¿Cuántos módulos contiene esa sola colección?

Siguiente: [secretos y estructura del proyecto](05-secrets-and-layout.md).

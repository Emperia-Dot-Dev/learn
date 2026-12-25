---
translationOf: 4a53634dfbb5
title: Playbooks
description: Describe un servidor web en un playbook, ejecútalo tantas veces como quieras y revisa los cambios antes de hacerlos.
---

# Playbooks

Los comandos ad hoc están bien para una acción rápida. Para configurar una máquina, lo que quieres es que los pasos estén escritos, revisados y se puedan repetir. Eso es un **playbook**: un archivo YAML que dice cómo deben quedar un grupo de máquinas.

## Un primer playbook

Este convierte los dos servidores web en servidores nginx con una página propia:

```yaml title="webservers.yml"
- name: Set up the web servers
  hosts: web
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Configure the site
      ansible.builtin.copy:
        src: files/site.conf
        dest: /etc/nginx/sites-available/default
        mode: "0644"
      notify: Reload nginx

    - name: Publish the home page
      ansible.builtin.copy:
        src: files/index.html
        dest: /var/www/html/index.html
        mode: "0644"

    - name: Start nginx
      ansible.builtin.service:
        name: nginx
        state: started

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

Copia dos archivos, que tienes que crear en una carpeta llamada `files`. El primero configura el sitio:

```nginx title="files/site.conf"
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";
}
```

El segundo, `files/index.html`, es la propia página. Basta con una línea: `<h1>Hello from Ansible</h1>`.

Un playbook es una lista de **plays**. Un play dice para qué hosts es y qué **tareas** debe ejecutar en ellos, en orden. Cada tarea llama a un módulo con sus argumentos, y su `name` es lo que lees en la salida. `become: true` aplica `--become` a todo el play. Fíjate en que las tareas describen estados, no acciones: nginx está *presente*, la página tiene *este contenido*, el servicio está *iniciado*.

## Ejecútalo

```console
$ ansible-playbook webservers.yml
...
PLAY RECAP *********************************************************************
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Abre <http://localhost:8080> y <http://localhost:8081>: los dos servidores muestran tu página. La primera tarea de la salida, *Gathering Facts*, es Ansible recopilando información sobre cada host, que usarás en la siguiente lección.

Ahora ejecuta el playbook por segunda vez. Todas las tareas informan `ok`, y el resumen dice `changed=0`: no hacía falta hacer nada, así que no se ha hecho nada. Cuando un playbook informa de cambios en su segunda ejecución, algo en él no es idempotente.

## Handlers

nginx debe recargarse cuando cambia su configuración, pero no en cada ejecución. Para eso están los **handlers**. La tarea *Configure the site* **notifica** al handler `Reload nginx`, y el handler solo se ejecuta si esa tarea ha informado `changed`. Se ejecuta al final del play, y una sola vez, por muchas tareas que lo hayan notificado.

Cambia el valor de `X-Managed-By` en `files/site.conf` y ejecuta el playbook: la salida termina con `RUNNING HANDLER [Reload nginx]`. Vuelve a ejecutarlo, y el handler no hace nada.

## Los comandos son el último recurso

`ansible.builtin.command` ejecuta cualquier comando. Es tentador, pero Ansible no puede saber lo que hace un comando, así que informa `changed` cada vez, y puede que no sea seguro repetir el comando:

```yaml
- name: Create the backup folder
  ansible.builtin.command: mkdir /srv/backups
```

La segunda ejecución falla con `mkdir: cannot create directory ‘/srv/backups’: File exists`. El módulo `ansible.builtin.file`, con `path: /srv/backups` y `state: directory`, describe en cambio el resultado, y no hace nada si la carpeta ya existe.

Busca primero un módulo. Cuando no lo haya, dile a Ansible cuándo saltarse el comando, por ejemplo con `creates: /srv/backups`, o que el comando nunca cambia nada, con `changed_when: false`.

## Revisa antes de cambiar

Añade una línea a `files/index.html` y ejecuta el playbook con dos opciones más. `--check` pregunta a cada módulo qué *cambiaría*, sin cambiar nada, y `--diff` muestra la diferencia en cada archivo:

```console
$ ansible-playbook webservers.yml --check --diff
...
TASK [Publish the home page] ***************************************************
--- before: /var/www/html/index.html
+++ after: /ansible/files/index.html
@@ -1 +1,2 @@
 <h1>Hello from Ansible</h1>
+<p>Every server gets the same page.</p>
```

Recarga la página en el navegador: no ha cambiado. Ejecuta el playbook sin `--check` para aplicar el cambio.

> [!WARNING]
> En el modo de comprobación no pasa nada de verdad, así que una tarea que depende de otra anterior puede fallar o equivocarse: en un servidor nuevo, nginx nunca llega a instalarse. El modo de comprobación es más útil en servidores que ya están configurados.

## Pruébalo tú

1. Añade una tarea que cree `/srv/backups` con `ansible.builtin.file`, y ejecuta el playbook dos veces. ¿Qué informa la segunda ejecución?
2. Sustitúyela por `ansible.builtin.command: mkdir /srv/backups` y ejecuta el playbook. ¿Qué pasa? Después, da al módulo dos argumentos, `cmd: mkdir /srv/backups` y `creates: /srv/backups`, y vuelve a ejecutarlo.
3. En tu propia terminal, ejecuta `curl --head http://localhost:8080`. ¿Qué cabecera ha añadido tu configuración?

Ya sabes lo suficiente para el [primer cuestionario](../quizzes/quiz.md).

Siguiente: [variables y plantillas](03-variables-and-templates.md).

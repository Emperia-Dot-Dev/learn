---
translationOf: 3ac426dbb002
title: Variables, facts y plantillas
description: Haz que un solo playbook sirva para muchas máquinas con variables, facts, plantillas Jinja2, condicionales y bucles.
---

# Variables, facts y plantillas

Tus dos servidores web muestran ahora la misma página. Los servidores reales rara vez son idénticos: tienen nombres, tamaños y funciones distintos, y a veces distribuciones distintas. En lugar de escribir un playbook por servidor, escribes un solo playbook y dejas que se adapte.

## Variables

Lo más sencillo es guardar las variables junto al inventario, en dos carpetas que Ansible lee por sí solo: `group_vars/<group>.yml` para un grupo, y `host_vars/<host>.yml` para un solo host.

```yaml title="group_vars/web.yml"
greeting: Hello from Ansible
```

```yaml title="host_vars/web2.yml"
greeting: Bonjour from Ansible
```

El módulo `debug` muestra el valor con el que se queda cada host:

```console
$ ansible web -m ansible.builtin.debug -a "var=greeting"
web1 | SUCCESS => {
    "greeting": "Hello from Ansible"
}
web2 | SUCCESS => {
    "greeting": "Bonjour from Ansible"
}
```

Gana el valor más específico: una variable de host tiene prioridad sobre una variable de grupo, y cualquier grupo tiene prioridad sobre `all`. Los valores que se pasan en la línea de comandos con `--extra-vars` (`-e`) tienen prioridad sobre todo lo demás.

## Facts

¿Recuerdas *Gathering Facts* al principio de cada play? Ansible pregunta a cada host por sí mismo: su sistema operativo, sus direcciones, su memoria, sus discos y mucho más. Puedes consultar esos **facts** directamente:

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

Entre otras cosas, esto muestra `"ansible_distribution": "Debian"` y `"ansible_distribution_version": "13.8"`. En un playbook, se leen desde `ansible_facts`, sin el prefijo `ansible_`: `ansible_facts['distribution']`. Ansible también define algunas variables propias, como `inventory_hostname`, el nombre del host en el inventario.

## Plantillas

Una **plantilla** es un archivo con marcadores de posición, escrito en el lenguaje Jinja2. `{{ ... }}` inserta un valor:

```jinja title="templates/index.html.j2"
<h1>{{ greeting }}</h1>
<p>{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}.</p>
```

En `webservers.yml`, publica la página con el módulo `template` en lugar de `copy`. Este rellena los marcadores de posición para cada host antes de escribir el archivo:

```yaml title="webservers.yml" {2,3}
    - name: Publish the home page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: /var/www/html/index.html
        mode: "0644"
```

Ejecuta el playbook con `--diff` y recarga las dos páginas. Ahora cada servidor se describe a sí mismo, y `web2` te saluda en francés. Puedes borrar `files/index.html`.

## Condicionales

`when` ejecuta una tarea solo si una condición es verdadera. Es la forma habitual de dar soporte a varias distribuciones, porque cada una instala el software con herramientas distintas. Sustituye la tarea *Install nginx* por estas dos:

```yaml title="webservers.yml"
    - name: Install nginx on Debian and Ubuntu
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
      when: ansible_facts['os_family'] == "Debian"

    - name: Install nginx on Fedora and Red Hat
      ansible.builtin.dnf:
        name: nginx
        state: present
      when: ansible_facts['os_family'] == "RedHat"
```

La condición es una expresión de Jinja2, escrita sin las llaves. Todas las máquinas de práctica usan Debian, así que la segunda tarea informa `skipping: [web1]`. El módulo `ansible.builtin.package` elige por sí solo el gestor de paquetes adecuado, pero los nombres de los paquetes también suelen cambiar, como `apache2` en Debian y `httpd` en Red Hat, así que las condiciones siguen haciendo falta.

## Bucles

`loop` repite una tarea por cada elemento de una lista, y `item` es el elemento actual. Pon el equipo en una variable para todos los hosts, y deja que un playbook nuevo cree una cuenta para cada persona, en todas las máquinas:

```yaml title="group_vars/all.yml"
team:
  - amira
  - lucas
```

```yaml title="users.yml"
- name: Create the team's accounts
  hosts: all
  become: true

  tasks:
    - name: Create an account for each person
      ansible.builtin.user:
        name: "{{ item }}"
        shell: /bin/bash
      loop: "{{ team }}"
```

Ejecuta `ansible-playbook users.yml`. Cada cuenta aparece en su propia línea de la salida, como `changed: [db1] => (item=amira)`.

> [!WARNING]
> En YAML, un valor que empieza por `{{` tiene que ir entre comillas. Sin ellas, YAML interpreta las llaves como el principio de un diccionario, y Ansible se detiene con `YAML parsing failed`.

## Pruébalo tú

1. Añade `host_vars/web1.yml` con un saludo propio y ejecuta `webservers.yml`. ¿Qué hosts informan `changed`?
2. Añade una tercera persona a `team` y ejecuta `users.yml` dos veces. ¿Cuántas cuentas se crean cada vez?
3. Ejecuta `webservers.yml` con `--extra-vars "greeting=Hi"`. ¿Qué páginas cambian, y por qué? Vuelve a ejecutarlo sin la opción para dejarlas como estaban.

Siguiente: [roles y colecciones](04-roles-and-collections.md).

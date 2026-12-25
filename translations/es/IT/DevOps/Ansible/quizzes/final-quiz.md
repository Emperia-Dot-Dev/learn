---
translationOf: 9d7396cafce6
title: Cuestionario final
description: Variables, plantillas, roles, colecciones y Vault. Termina antes las lecciones.
---

## Qué valor gana

El rol `webserver` define `greeting: Hello` en `defaults/main.yml`. `group_vars/web.yml` define `greeting: Hello from Ansible`, y `host_vars/web2.yml` define `greeting: Bonjour from Ansible`. ¿Qué saludo muestra `web2`?

- [ ] `Hello`, porque el rol es lo más cercano a la plantilla
- [ ] `Hello from Ansible`, porque `web2` está en el grupo `web`
- [x] `Bonjour from Ansible`

Explanation: Gana el valor más específico. Una variable de host tiene prioridad sobre una variable de grupo, y los valores predeterminados de un rol tienen la prioridad más baja de todas, y por eso sirven tan bien como valores predeterminados. Los valores que se dan más cerca de la tarea, como `--extra-vars` en la línea de comandos, tendrían prioridad sobre la variable de host.

## Comillas

¿Qué tarea es YAML válido?

- [ ] Sin comillas

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: {{ item }}
    loop: "{{ team }}"
  ```

- [x] Con comillas

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: "{{ item }}"
    loop: "{{ team }}"
  ```

Explanation: En YAML, un valor que empieza por `{` es un diccionario. Un valor que empieza por `{{` tiene que ir entre comillas para que YAML se lo pase a Ansible como texto, y Jinja2 pueda rellenarlo.

## Un playbook, dos distribuciones

Un playbook debe instalar `apache2` en Debian y `httpd` en Red Hat. ¿Cómo distingue las máquinas?

- [x] Con `when: ansible_facts['os_family'] == "Debian"` en una tarea, y `"RedHat"` en la otra
- [ ] No le hace falta: `ansible.builtin.package` traduce los nombres de los paquetes entre distribuciones
- [ ] Tienes que poner las máquinas Debian y las Red Hat en playbooks separados

Explanation: Los facts se recopilan de cada host al principio del play, así que una condición sobre `os_family` se adapta a la máquina en la que se ejecuta la tarea, sea cual sea. `ansible.builtin.package` elige el gestor de paquetes adecuado, pero instala el nombre que le das, y los nombres suelen cambiar de una distribución a otra.

## Roles

¿Cuáles de estas afirmaciones son ciertas?

- [x] Los valores predeterminados de un rol son fáciles de sobrescribir desde `group_vars` o `host_vars`
- [x] Una tarea de un rol encuentra `src: index.html.j2` en la carpeta `templates` del rol
- [ ] Un rol tiene que estar publicado en Ansible Galaxy para que un playbook pueda usarlo
- [ ] El `tasks/main.yml` de un rol empieza con `tasks:`, como en un playbook

Explanation: Un rol es solo una carpeta con una estructura fija, y puede estar en la carpeta `roles` de tu proyecto. Su `tasks/main.yml` es una lista simple de tareas. Ansible sabe dónde están los archivos, las plantillas y los valores predeterminados de un rol, así que no tienes que escribir esas rutas.

## Un módulo que falta

Un playbook se detiene con `couldn't resolve module/action 'community.general.timezone'`. ¿Cuál es la solución más probable?

- [x] Instalar la colección en el nodo de control, con `ansible-galaxy collection install -r requirements.yml`
- [ ] Instalar `community.general` en todos los nodos gestionados
- [ ] Usar en su lugar `ansible.builtin.command: timedatectl set-timezone Etc/UTC`

Explanation: Las colecciones se instalan en el nodo de control, que copia los módulos a los nodos gestionados cuando los ejecuta. Sustituir un módulo por un comando esquiva el error, pero renuncia a la idempotencia, y `timedatectl` no está disponible en todos los sistemas.

## Secretos

¿Cuáles de estas son buenas prácticas con Ansible Vault?

- [x] Hacer commit de `group_vars/web/vault.yml` en Git una vez cifrado
- [x] Referirse a cada secreto mediante una variable normal en `vars.yml`, como `admin_password: "{{ vault_admin_password }}"`
- [ ] Hacer commit del archivo con la contraseña del vault junto al vault, para que CI pueda leerlo
- [ ] Confiar solo en `ansible-vault rekey` cuando alguien deja el equipo

Explanation: Es seguro hacer commit de un archivo de vault cifrado; lo que debe quedarse fuera de Git es la contraseña del vault. Una contraseña del vault nueva impide que un antiguo miembro abra las versiones futuras, pero puede que ya haya visto los secretos, así que también hay que cambiarlos.

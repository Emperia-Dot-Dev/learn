---
translationOf: 8a78f8626a46
title: Secretos y estructura del proyecto
description: Guarda las contraseñas cifradas con Ansible Vault y organiza un proyecto en el que pueda trabajar un equipo.
---

# Secretos y estructura del proyecto

Tarde o temprano, un playbook necesita una contraseña. Si la escribes en `group_vars`, acaba en Git, donde cualquiera con acceso al repositorio puede leerla, en todas las copias y en el historial, para siempre. **Ansible Vault** te permite, en cambio, hacer commit de los secretos cifrados.

## Una página solo para administradores

nginx puede informar de su actividad en una página de estado. Solo los administradores deberían verla, así que protégela con una contraseña. Añade un `location` a la configuración del sitio:

```nginx title="roles/webserver/files/site.conf" {7-11}
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";

    location = /status {
        stub_status;
        auth_basic "Admins only";
        auth_basic_user_file /etc/nginx/htpasswd;
    }
}
```

El módulo `community.general.htpasswd` escribe el archivo de contraseñas. Necesita la biblioteca de Python passlib en el nodo gestionado, así que instálala junto con nginx: en la primera tarea del rol, convierte `name` en una lista, `name: [nginx, python3-passlib]`. Después añade una tarea antes de *Configure the site*:

```yaml title="roles/webserver/tasks/main.yml"
- name: Give the admin a password
  community.general.htpasswd:
    path: /etc/nginx/htpasswd
    name: admin
    password: "{{ admin_password }}"
    hash_scheme: sha512_crypt
    owner: root
    group: www-data
    mode: "0640"
```

El archivo solo guarda un hash de la contraseña. nginx lo lee como el usuario `www-data`, así que ese grupo puede leerlo, y nadie más.

## Cifra la contraseña

Convierte `group_vars/web.yml` en una carpeta: muévelo a `group_vars/web/vars.yml`. Ansible lee todos los archivos de la carpeta. Después crea un archivo cifrado a su lado:

```console
$ ansible-vault create group_vars/web/vault.yml
New Vault password:
Confirm New Vault password:
```

Elige una contraseña para el vault y recuérdala. Se abre un editor: escribe una línea, `vault_admin_password:` seguido de una contraseña larga de tu elección, guarda con `Ctrl+O` y `Enter`, y sal con `Ctrl+X`. Abre el archivo en tu editor habitual, y solo verás esto:

```text title="group_vars/web/vault.yml"
$ANSIBLE_VAULT;1.1;AES256
33353261353062623236633038323764663434623562656665356164326336356534313331636261
...
```

Por último, da al secreto un nombre normal en `group_vars/web/vars.yml`:

```yaml title="group_vars/web/vars.yml" {2}
greeting: Hello from Ansible
admin_password: "{{ vault_admin_password }}"
```

Esta costumbre compensa más adelante: puedes buscar `admin_password` y encontrar dónde se define, aunque el propio archivo del vault sea ilegible. `ansible-vault view` muestra un archivo cifrado, `ansible-vault edit` lo modifica y `ansible-vault encrypt` cifra un archivo que ya existe.

## Ejecuta con la contraseña del vault

```console
$ ansible-playbook site.yml
...
[ERROR]: Attempting to decrypt but no vault secrets found.
$ ansible-playbook site.yml --ask-vault-pass
Vault password:
```

A partir de ahora, todos los comandos que afecten a los servidores web necesitan la contraseña del vault, incluidos los comandos ad hoc, porque Ansible carga sus variables.

Ahora prueba la página desde tu propia terminal. `curl http://localhost:8080/status` recibe la página *401 Authorization Required* de nginx, y `curl --user admin http://localhost:8080/status` pide la contraseña y después muestra los contadores de nginx. La contraseña no aparece en la salida de Ansible, porque el módulo la marca como secreta. En tus propias tareas, `no_log: true` oculta los argumentos y los resultados de una tarea.

> [!CAUTION]
> Para ejecutar playbooks sin escribir nada, por ejemplo en CI, `--vault-password-file` lee la contraseña del vault de un archivo. Mantén ese archivo fuera de Git y guárdalo en los ajustes de secretos de tu CI.

## Un proyecto ordenado

Este es el proyecto que has construido, con la estructura que siguen la mayoría de los proyectos de Ansible:

```text
ansible-lab/
├── ansible.cfg
├── inventory.ini
├── requirements.yml        collections, with their versions
├── site.yml                which roles each group gets
├── group_vars/
│   ├── all.yml
│   └── web/
│       ├── vars.yml
│       └── vault.yml       encrypted
├── host_vars/
│   └── web2.yml
├── roles/
│   ├── common/
│   └── webserver/
└── compose.yaml            the practice machines, not part of Ansible
```

Los playbooks dicen *qué* roles van dónde, los roles dicen *cómo* y las variables dicen *qué cambia*. Cuando gestiones varios entornos, da a cada uno su propia carpeta de inventario, como `inventories/staging/` e `inventories/production/`, con sus propios `group_vars`.

## Pruébalo tú

1. Cambia la contraseña de administrador con `ansible-vault edit` y ejecuta `site.yml`. ¿Qué tarea informa `changed`? ¿Funciona la contraseña nueva, aunque nginx no se haya recargado?
2. Ejecuta `ansible-playbook site.yml --ask-vault-pass -v` para ver más detalle. ¿Encuentras la contraseña en algún lugar de la salida?
3. Cambia la contraseña del vault con `ansible-vault rekey group_vars/web/vault.yml`. Cuando alguien deja el equipo, ¿por qué esto no basta por sí solo?

Cuando quieras, haz el [cuestionario final](../quizzes/final-quiz.md). Cuando hayas terminado con el laboratorio, sal del nodo de control con `exit` y ejecuta `docker compose down --volumes` para eliminarlo.

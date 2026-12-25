---
translationOf: d5f5bb1fd5c9
title: Comprueba lo que has entendido
description: Cinco preguntas sobre cómo funciona Ansible, los comandos ad hoc y los playbooks.
---

## Qué necesita un nodo gestionado

¿Qué debe tener un servidor Linux para que Ansible pueda gestionarlo?

- [x] Un servidor SSH en el que el nodo de control pueda iniciar sesión
- [x] Python 3
- [ ] Un agente de Ansible, ejecutándose como servicio
- [ ] El propio Ansible, en la misma versión que en el nodo de control

Explanation: Ansible funciona sin agente. Inicia sesión por SSH, copia cada módulo en el nodo, lo ejecuta con Python y lo borra. Solo el nodo de control tiene Ansible instalado.

## Permiso denegado

`ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"` falla con `Permission denied`. ¿Cuál es la mejor solución?

- [ ] Poner `remote_user = root` en `ansible.cfg`
- [x] Añadir `--become` al comando
- [ ] Usar en su lugar `ansible.builtin.command` con `sudo apt-get install tree`

Explanation: `--become` ejecuta el módulo a través de `sudo` mientras sigues iniciando sesión como un usuario normal, que es el principio de mínimo privilegio. Iniciar sesión como root, en los servidores que lo permiten, da todo el poder a cada paso. Una tarea `command` además perdería la idempotencia: Ansible ya no podría saber si `tree` estaba instalado.

## La segunda ejecución

Ejecutas un playbook dos veces seguidas, y nada más ha tocado los servidores entretanto. El segundo resumen dice `changed=1` para todos los hosts. ¿Cuál es la causa más probable?

- [ ] Ansible siempre repite la última tarea de un play
- [ ] La primera ejecución no terminó
- [x] Una tarea no es idempotente, por ejemplo una tarea `ansible.builtin.command`

Explanation: Un playbook que describe estados debería informar `changed=0` la segunda vez. Los módulos como `apt`, `copy` y `file` comprueban antes de actuar. Una tarea `command` informa `changed` cada vez, salvo que añadas `creates:` o `changed_when:`.

## Handlers

La tarea *Configure the site* notifica al handler *Reload nginx*. ¿Cuándo se recarga nginx?

- [ ] Cada vez que se ejecuta el playbook
- [ ] Justo después de la tarea, haya cambiado algo o no
- [x] Una vez, al final del play, y solo si la tarea ha informado `changed`

Explanation: Los handlers esperan al final del play y se ejecutan una sola vez, por muchas tareas que los hayan notificado. Si el archivo de configuración ya era correcto, la tarea informa `ok` y nginx no se toca.

## El modo de comprobación

¿Cuáles de estas afirmaciones son ciertas para `ansible-playbook webservers.yml --check --diff`?

- [x] No se cambia nada en los servidores
- [x] Muestra qué líneas de cada archivo cambiarían
- [ ] Aplica los cambios y después muestra lo que ha cambiado
- [ ] Su predicción siempre es exacta, incluso en un servidor que todavía no está configurado

Explanation: El modo de comprobación pregunta a cada módulo qué haría, sin hacerlo. Como no pasa nada de verdad, una tarea que depende de otra anterior, como iniciar un servicio que nunca se llegó a instalar, puede fallar o equivocarse.

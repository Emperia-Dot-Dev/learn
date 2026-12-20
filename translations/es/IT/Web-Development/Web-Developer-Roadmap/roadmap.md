---
translationOf: 02f06d152ab4
title: Hoja de ruta para el desarrollo web
description: Un camino desde tu primera página HTML hasta una aplicación full stack desplegada, con lo que puedes dejar para más adelante.
duration: De 6 a 12 meses
tags: Web, HTML, CSS, JavaScript, Carrera profesional
---

# Hoja de ruta para el desarrollo web

Hay más cosas que aprender de las que nadie puede abarcar, y la mayoría de las listas lo empeoran al incluirlo todo. Esta es corta a propósito. Síguela de arriba abajo y construye algo en cada etapa.

```mermaid
flowchart TD
    A[1. Páginas: HTML y CSS] --> B[2. Comportamiento: JavaScript]
    B --> C[3. Herramientas: Git y la terminal]
    C --> D[4. Interfaces: un framework]
    C --> E[5. Servidores: un lenguaje de backend]
    D --> F[6. Datos: SQL]
    E --> F
    F --> G[7. Puesta en producción: despliegue y supervisión]
```

## 1. Páginas

Aprende primero HTML semántico y después maquetación con CSS. Si esta base es sólida, aprovecharás todo lo que viene después.

- [ ] Encabezados, listas, enlaces, imágenes, tablas y formularios
- [ ] El modelo de caja, flexbox y grid
- [ ] Diseño adaptable (responsive) sin framework
- [ ] Navegación con el teclado y etiquetas: la accesibilidad es más fácil de aprender ahora que de añadir después

**Construye:** una página sobre un tema que te importe y que se lea bien en un teléfono.

## 2. Comportamiento

- [ ] Variables, funciones, arrays y objetos
- [ ] Los eventos y el DOM
- [ ] `fetch`, promesas y `async`/`await`
- [ ] Leer un mensaje de error y usar el depurador

**Construye:** una herramienta pequeña que use una API pública, como una página con el pronóstico del tiempo.

## 3. Herramientas

- [ ] Git: commits, ramas, fusiones y cómo deshacer un error
- [ ] GitHub: pull requests y revisiones
- [ ] La terminal: moverse por las carpetas, ejecutar programas y los [permisos de archivos](../../DevOps/Linux-Permissions/cheatsheet.md)

**Construye:** nada nuevo. Sube a GitHub los dos primeros proyectos. Después, [aporta algo aquí](/contribute): requiere exactamente estas habilidades.

## 4. Interfaces

Elige **uno** de estos: React, Vue o Svelte, y quédate con él. Las ideas valen para todos: componentes, estado y mantener la pantalla al día con tus datos.

> [!TIP]
> ¿Puedes explicar qué hace el framework por ti? Si no, dedica otras dos semanas a JavaScript sin framework. Valdrá la pena.

## 5. Servidores

Elige **un** lenguaje. Con JavaScript tienes un lenguaje menos que aprender. Python, Go, PHP, Java y C# son también buenas opciones, con mucha oferta de trabajo.

- [ ] Métodos, cabeceras y [códigos de estado](../../Networking/HTTP-Status-Codes/quiz.md) de HTTP
- [ ] Una API JSON que crea, lee, actualiza y borra
- [ ] Sesiones y hash de contraseñas
- [ ] Validar todo lo que llega de fuera

**Construye:** el [proyecto del acortador de enlaces](../Build-a-Link-Shortener/project.md).

## 6. Datos

- [ ] Tablas, claves y relaciones
- [ ] `SELECT`, `JOIN`, `GROUP BY`
- [ ] Los índices y cómo ver si se está usando uno
- [ ] Transacciones

Empieza con PostgreSQL o SQLite. Recurre a otra cosa cuando puedas nombrar el problema que resuelve.

## 7. Puesta en producción

- [ ] Variables de entorno y secretos
- [ ] [Contenedores](../../DevOps/Docker/course.md)
- [ ] Pruebas que se ejecutan en cada pull request
- [ ] Registros (logs) y una alerta cuando el sitio está caído

**Construye:** despliega tu proyecto, dale la dirección a cinco personas y observa cómo lo usan.

## Qué dejar para más adelante

Los microservicios, Kubernetes, GraphQL y las bibliotecas de gestión del estado resuelven problemas que todavía no tienes. Reconocerás el momento en que los tengas.

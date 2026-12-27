---
translationOf: bc6e1c295a84
title: Fundamentos de React
description: Crea interfaces de usuario interactivas con componentes, estado, efectos secundarios, pruebas, enrutamiento en el cliente y datos obtenidos de una API.
tags:
  - React
  - JavaScript
  - Frontend
  - Web
duration: 4 horas
prerequisites:
  - Conocimientos básicos de HTML y CSS
  - "JavaScript moderno (ES6+): funciones flecha, desestructuración, métodos de arrays, módulos y promesas"
  - Node.js y npm instalados en tu equipo
objectives:
  - Crear componentes de interfaz reutilizables con JSX, props, listas y campos controlados
  - Gestionar el estado de los componentes y compartirlo de forma ordenada levantándolo al padre común
  - Sincronizar componentes con sistemas externos mediante useEffect y funciones de limpieza
  - Escribir pruebas de interfaz centradas en el usuario con Vitest, React Testing Library y mocks
  - Añadir navegación entre varias páginas, layouts anidados y rutas dinámicas con React Router
  - Obtener datos remotos con estados de carga y de error, hooks personalizados y solicitudes en paralelo
---

Mantener una interfaz compleja al día con datos que cambian es justo donde la manipulación directa del DOM empieza a fallar. Un solo clic actualiza un contador, cambia un botón, filtra una lista y oculta un mensaje de error, y basta con olvidar una sola de esas actualizaciones para que la pantalla quede desfasada.

React lo resuelve convirtiendo la interfaz en una función de tus datos. Divides la pantalla en componentes pequeños, describes cómo debe verse cada uno para un estado dado y dejas que React actualice el DOM cada vez que ese estado cambia.

## Cómo funciona este curso

La primera vez, lee las lecciones en orden. Cada una se centra en una sola idea fundamental, usa fragmentos de código cortos y termina con un pequeño ejercicio para probar en tu propio editor.

| Parte | Qué harás |
|------|----------|
| Componentes, JSX y estado | Crear componentes, renderizar listas, gestionar el estado con `useState` y conectar campos controlados |
| Efectos secundarios y `useEffect` | Ejecutar código fuera del ciclo de renderizado, controlar los arrays de dependencias y limpiar temporizadores o suscripciones |
| Pruebas de componentes de React | Renderizar componentes en un entorno de pruebas y comprobar lo que los usuarios ven y en qué hacen clic |
| Mocks de callbacks y componentes | Aislar las pruebas con funciones falsas (`vi.fn`) y sustitutos ligeros de los componentes hijos (`vi.mock`) |
| Enrutamiento en el cliente con React Router | Asociar las URL a vistas, crear layouts anidados, gestionar parámetros y probar componentes con rutas |
| Obtener datos en React | Cargar datos de una API de forma segura con estados de carga y de error, hooks personalizados reutilizables y solicitudes en paralelo |

## La visión general

Cada pantalla de React sigue un mismo ciclo predecible. React llama a las funciones de tus componentes con sus props y su estado actuales, convierte el JSX que devuelven en actualizaciones del DOM y espera. Cuando el usuario interactúa con la página, o un efecto recibe datos nuevos, actualizas el estado y React vuelve a recorrer el ciclo.

```mermaid
flowchart LR
  A[Estado y props] --> B[Función del componente]
  B --> C[Interfaz en pantalla]
  C --> D[Evento del usuario o efecto]
  D -->|setState| A
```

> [!TIP]
> Antes de empezar, comprueba que Node.js está listo ejecutando `node -v` en tu terminal. Para seguir el curso en tu equipo, crea un proyecto nuevo con Vite:
>
> ```bash
> npm create vite@latest react-practice -- --template react
> cd react-practice
> npm install
> npm run dev
> ```

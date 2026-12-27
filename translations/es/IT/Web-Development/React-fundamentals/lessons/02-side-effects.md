---
translationOf: 85b5766a2b3d
title: Efectos secundarios y useEffect
description: Sincroniza componentes con temporizadores, API del navegador y datos remotos mediante useEffect, arrays de dependencias y funciones de limpieza.
duration: 40 minutos
---

## 1. Conceptos

Un **efecto secundario** es cualquier cosa que hace un componente aparte de devolver la interfaz, como llamar a una API, iniciar un temporizador, escuchar eventos de la ventana o cambiar `document.title`.

**Renderizado y nuevo renderizado:**
- **Renderizado:** React llama a la función de tu componente para averiguar qué debe aparecer en pantalla.
- **Nuevo renderizado:** React vuelve a llamar a esa *misma* función después de que cambien el estado o las props.
- React conserva los valores del estado entre renderizados (`useState(0)` solo usa `0` en el primer renderizado de todos).
- Todo el código escrito directamente en el cuerpo del componente se vuelve a ejecutar en cada nuevo renderizado.

## 2. Por qué los efectos no pueden ir en el cuerpo del componente

Las funciones del navegador como `setInterval` crean un temporizador completamente nuevo cada vez que las llamas: no comprueban si ya hay un temporizador anterior en marcha.

```jsx
import { useState } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  // BAD: starts a new timer on every re-render
  setInterval(() => setElapsed((prev) => prev + 1), 1000);

  return <p>Talk time: {elapsed}s</p>;
}
```

Mira lo que pasa paso a paso:
1. El renderizado 1 llama a `setInterval` e inicia el temporizador A.
2. El temporizador A hace tic y llama a `setElapsed`, que actualiza el estado.
3. La actualización del estado provoca el renderizado 2, que inicia el temporizador B mientras el temporizador A sigue en marcha.
4. Ahora hacen tic dos temporizadores, que inician otros dos, y el número se duplica sin control.

| Tiempo | Temporizadores en marcha | Temporizadores nuevos | Total de temporizadores después |
|------|----------------|--------------------|--------------------|
| 0 s   | 0              | 1                  | 1                  |
| 1 s   | 1              | 1                  | 2                  |
| 2 s   | 2              | 2                  | 4                  |
| 3 s   | 4              | 4                  | 8                  |

## 3. Sintaxis de `useEffect`

`useEffect` ejecuta efectos secundarios *después* de que React actualice la pantalla, te deja decidir *cuándo* se vuelven a ejecutar y te da un lugar donde *limpiar* después:

```jsx
useEffect(
  () => {
    // 1. EFFECT: code to run after render

    return () => {
      // 3. CLEANUP: undo whatever the effect started
    };
  },
  [] // 2. DEPENDENCIES: values that trigger a re-run
);
```

## 4. El array de dependencias

```jsx
useEffect(() => { /* ... */ });         // after EVERY render
useEffect(() => { /* ... */ }, []);     // once, when the component mounts
useEffect(() => { /* ... */ }, [a, b]); // on mount, and whenever a or b changes
```

- El estado decide cuándo se vuelve a renderizar el **componente**.
- El array de dependencias decide cuándo se vuelve a ejecutar el **efecto**.
- Incluye en el array todos los valores reactivos (estado o props) que lea tu efecto.

### Ejemplo: volver a pedir los datos cuando cambia una ruta o una prop

```jsx
useEffect(() => {
  fetch(`/api/tracks/${trackId}`)
    .then((res) => res.json())
    .then((data) => setTrack(data));
}, [trackId]);
```

### Ejemplo: sincronizar el título de la pestaña del navegador

Si quieres que la pestaña del navegador muestre el nombre del evento que se está editando:

```jsx
useEffect(() => {
  document.title = eventTitle || "Event Dashboard";
}, [eventTitle]);
```

- **Primer renderizado:** `eventTitle` es `""`, así que la pestaña muestra `"Event Dashboard"`.
- **Mientras escribes:** cada cambio de `eventTitle` vuelve a ejecutar el efecto y actualiza el título de la pestaña.
- **Si usaras `[]` en su lugar:** el efecto solo se ejecutaría una vez, así que el título de la pestaña se quedaría en `"Event Dashboard"`.

### Ejemplo: obtener datos al montar el componente

```jsx
import { useState, useEffect } from "react";

function Committee() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    async function loadMembers() {
      const res = await fetch("/api/committee");
      const data = await res.json();
      setMembers(data);
    }
    loadMembers();
  }, []);

  return (
    <ul>
      {members.map((member) => (
        <li key={member.id}>{member.name}</li>
      ))}
    </ul>
  );
}
```

- **`[]` está vacío** porque la solicitud no depende de ningún valor de props ni de estado.
- **Define la función `async` dentro del efecto.** No escribas `useEffect(async () => ...)`, porque una función `async` devuelve una promesa, y React espera `undefined` o una función de limpieza.
- **Empieza con `useState([])`** para que `.map()` renderice sin problemas una lista vacía antes de que lleguen los datos.

**Qué pasa, en orden:**
1. El renderizado 1 dibuja un `<ul>` vacío porque `members` es `[]`.
2. Después de pintar la pantalla, el efecto se ejecuta y pide `/api/committee`.
3. Cuando llega la respuesta, `setMembers(data)` actualiza el estado.
4. El renderizado 2 muestra los miembros obtenidos.
5. Como `[]` nunca cambia, el efecto **no** se vuelve a ejecutar.

## 5. La función de limpieza

Siempre que un efecto **inicie** algo continuo (un temporizador, una suscripción o un listener de eventos), devuelve una función de limpieza que lo **detenga**:

```jsx
import { useState, useEffect } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timerId = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  return <p>Talk time: {elapsed}s</p>;
}
```

React ejecuta la limpieza en dos momentos:
- Justo antes de volver a ejecutar el efecto.
- Cuando el componente se desmonta (sale de la pantalla).

> [!WARNING]
> En modo de desarrollo, el `<StrictMode>` de React monta, desmonta y vuelve a montar los componentes una vez, a propósito, para detectar las limpiezas que faltan. Si olvidas `clearInterval(timerId)`, el temporizador irá al doble de velocidad desde el principio.

## 6. Comparar configuraciones del temporizador

| Configuración | Comportamiento |
|-------|----------|
| `[]` + limpieza | Un solo temporizador, creado una vez. Es la opción más limpia. |
| `[elapsed]` + limpieza | Un temporizador cada vez, que se destruye y se vuelve a crear cada segundo. Funciona, pero no hace falta. |
| `[elapsed]`, sin limpieza | Los temporizadores se acumulan rápidamente (4 a los 2 s, 8 a los 3 s). |

Con la función de actualización `setElapsed((prev) => prev + 1)` se lee automáticamente el valor más reciente, así que `elapsed` no tiene por qué ir en el array de dependencias.

## 7. ¿Necesito un efecto?

> [!TIP]
> Pregúntate: *«¿Estoy sincronizando el componente con algo externo a React?»* Si la respuesta es sí, usa `useEffect`. Si es no, probablemente no lo necesites.

```jsx
// Derived from state: compute right during render
const totalCost = ticketPrice * ticketCount;

// User interaction: handle in an event handler
<input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} />
```

| Desencadenante | Dónde va | Ejemplo |
|---------|------------------|---------|
| El usuario ha hecho algo | **Controlador de eventos** | Hacer clic en Register; enviar un formulario |
| El componente se ha montado o han cambiado los datos | **`useEffect`** | Cargar `/api/committee` al cargar la página; actualizar `document.title` cuando cambia `eventTitle` |

- **¿Quieres restablecer el estado de un componente cuando cambia un elemento?** Pásale una nueva prop `key`.
- **¿Quieres que dos componentes compartan estado?** Levanta el estado a su padre común.

## 8. Resumen rápido

1. Un efecto secundario es cualquier trabajo que hace un componente además de devolver JSX.
2. Pon los efectos secundarios en `useEffect` para que no se ejecuten de forma inesperada en cada renderizado.
3. El array de dependencias fija **cuándo** se ejecuta el efecto; la función de limpieza se encarga de **deshacerlo**.
4. Cada vez que un efecto inicie un temporizador o un listener, devuelve una función de limpieza que lo detenga.
5. No uses `useEffect` para valores que puedes calcular durante el renderizado ni para acciones que provoca el usuario con sus clics.

## Pruébalo tú

Añade a `TalkTimer` un botón **Pause / Resume** con un estado booleano `isRunning`:

1. Añade `isRunning` al array de dependencias de `useEffect`.
2. Inicia `setInterval` solo cuando `isRunning` sea `true`, y comprueba que la limpieza borra el intervalo cuando el temporizador se pausa.

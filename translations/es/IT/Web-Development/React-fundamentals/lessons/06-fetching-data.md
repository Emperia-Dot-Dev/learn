---
translationOf: 9339372e6d8a
title: Obtener datos en React
description: Carga datos remotos de una API con useEffect, gestiona los estados de carga y de error, extrae hooks personalizados y evita las cascadas de solicitudes.
duration: 45 minutos
---

## 1. La visión general

Las aplicaciones reales cargan datos de un servidor o de una API en lugar de depender de arrays escritos a mano en el código. Como viste en la lección 2 (Efectos secundarios y `useEffect`), obtener datos es un **efecto secundario**, porque implica comunicarse con un sistema externo a React.

La mayoría de las solicitudes básicas en React siguen el mismo patrón de tres partes:

1. **`useState`** para guardar los datos, un indicador de carga y el posible error.
2. **`useEffect`** con `[]` para ejecutar la solicitud una vez, cuando se monta el componente.
3. **Retornos condicionales** para mostrar un mensaje de carga, un mensaje de error o la interfaz con los datos cargados.

## 2. `fetch` en JavaScript puro

Antes de combinar `fetch` con React, así es como funciona en JavaScript puro:

```javascript
async function showSpeakers() {
  try {
    const response = await fetch("/api/speakers");
    const speakers = await response.json();
    console.log(speakers);
  } catch (err) {
    console.error("Failed to load speakers:", err);
  }
}

showSpeakers();
```

`fetch` devuelve una **promesa** que se resuelve con un objeto `Response`. Al llamar a `response.json()`, el cuerpo JSON se convierte en objetos o arrays de JavaScript.

## 3. Obtener datos dentro de un componente de React

Pon la solicitud dentro de `useEffect` y guarda el resultado en el estado:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadSpeakers();
  }, []);

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Dos reglas que debes tener en cuenta:
- Llamar a `fetch` directamente en el cuerpo del componente iniciaría una solicitud nueva en cada renderizado, y `setSpeakers` provocaría otro renderizado: un bucle infinito de solicitudes. `[]` ejecuta la solicitud una sola vez, al montar el componente.
- Define siempre la función `async` *dentro* de `useEffect`, no como el propio callback de `useEffect`.

## 4. Gestionar los errores

Los servidores se caen, las conexiones se cortan y las URL devuelven `404` o `500`. Guarda los mensajes de error en el estado para que el usuario reciba una explicación clara en lugar de una lista vacía:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadSpeakers();
  }, []);

  if (error) {
    return <p role="alert">Could not load speakers: {error}</p>;
  }

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

> [!WARNING]
> `fetch` solo rechaza su promesa cuando falla la red (por ejemplo, si te quedas sin conexión). Las respuestas HTTP `404` y `500` se resuelven con normalidad, así que comprueba siempre `if (!response.ok)` (que detecta cualquier código de estado fuera de `200–299`) y lanza tú mismo un error.

## 5. Añadir un estado de carga

Mientras la solicitud está en curso, muestra un mensaje de carga en lugar de una lista vacía. Empieza con `loading` en `true` y ponlo en `false` dentro de `finally`, para que la carga termine tanto si la solicitud sale bien como si falla:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Comprueba primero `loading`, después `error` y, por último, renderiza la interfaz con los datos.

> [!TIP]
> Si el usuario abandona la página antes de que termine una solicitud lenta, puedes cancelarla limpiamente: crea un `AbortController`, pasa `{ signal: controller.signal }` a `fetch` y llama a `controller.abort()` en la función de limpieza de tu `useEffect`.

## 6. Extraer un hook personalizado

Mover el estado y el efecto a un **hook personalizado** mantiene cortos los componentes y permite que varios de ellos reutilicen la misma lógica de obtención de datos:

- Un hook personalizado es una función normal que llama a hooks integrados de React (`useState`, `useEffect`, etc.).
- Su nombre **debe empezar por `use`** seguido de una mayúscula (como `useSpeakers`), para que React y ESLint puedan aplicar las reglas de los hooks.

```jsx
import { useEffect, useState } from "react";

function useSpeakers() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  return { speakers, error, loading };
}

export function SpeakerList() {
  const { speakers, error, loading } = useSpeakers();

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

## 7. Evitar las cascadas de solicitudes

Imagina que `EventPage` pide primero los detalles del evento y solo renderiza su hijo `<SessionList />` cuando llega el evento. Si después `<SessionList />` empieza a pedir las sesiones en su propio `useEffect`, la segunda solicitud tiene que esperar a que termine la primera. Esa cadena secuencial es una **cascada de solicitudes** (*request waterfall*), y hace que la página vaya más lenta.

```mermaid
flowchart TD
  subgraph Waterfall [Cascada - secuencial y lenta]
    W1[Se renderiza EventPage] --> W2[Solicitud del evento] --> W3[Llega el evento] --> W4[Se renderiza SessionList] --> W5[Solicitud de las sesiones] --> W6[Llegan las sesiones]
  end

  subgraph Parallel [Subidas al padre - en paralelo y más rápidas]
    P1[Se renderiza EventPage] --> P2[Solicitud del evento]
    P1 --> P3[Solicitud de las sesiones]
    P2 --> P4[Se renderizan EventPage y SessionList]
    P3 --> P4
  end
```

*Diagrama en texto:* en una cascada, `EventPage` espera los detalles del evento antes de montar `SessionList`, que entonces pide las sesiones. Si subes las dos solicitudes a `EventPage`, empiezan a la vez, y `sessions` se pasa hacia abajo como prop.

> [!TIP]
> Sube las solicitudes independientes al padre común para que se ejecuten en paralelo con `Promise.all`, y después pasa los resultados hacia abajo como props.

```jsx
import { useEffect, useState } from "react";
import { SessionList } from "./SessionList";

export function EventPage({ eventId }) {
  const [eventData, setEventData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const [eventRes, sessionsRes] = await Promise.all([
          fetch(`/api/events/${eventId}`), fetch(`/api/events/${eventId}/sessions`),
        ]);

        if (!eventRes.ok || !sessionsRes.ok) {
          throw new Error("Could not load event data");
        }

        const [eventJson, sessionsJson] = await Promise.all([
          eventRes.json(),
          sessionsRes.json(),
        ]);

        if (active) {
          setEventData(eventJson);
          setSessions(sessionsJson);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadPage();
    return () => {
      active = false;
    };
  }, [eventId]);

  if (error) return <p role="alert">{error}</p>;
  if (!eventData) return <p>Loading event...</p>;

  return (
    <main>
      <h1>{eventData.title}</h1>
      <SessionList sessions={sessions} />
    </main>
  );
}
```

## 8. Bibliotecas para obtener datos

A medida que tu aplicación crece, bibliotecas como **TanStack Query** y **SWR** se encargan automáticamente de la caché, los reintentos, la eliminación de solicitudes duplicadas y las actualizaciones en segundo plano. Si aprendes primero `fetch` + `useEffect` a secas, te resultará mucho más fácil entender lo que esas herramientas hacen por debajo.

## 9. Hoja de referencia

| Necesidad | Patrón |
|------|---------|
| Guardar los datos obtenidos | `useState([])` o `useState(null)` |
| Enviar una solicitud una vez, al montar el componente | `useEffect(() => { ... }, [])` |
| Capturar errores HTTP 4xx / 5xx | `if (!response.ok) throw new Error(...)` |
| Guardar los mensajes de error para mostrarlos | `catch (err) { setError(err.message); }` |
| Terminar la carga tanto si sale bien como si falla | `finally { setLoading(false); }` |
| Renderizar la vista adecuada | `if (loading) ...`, después `if (error) ...` y, por último, los datos |
| Reutilizar la lógica de obtención de datos | Extraer un hook personalizado llamado `useSomething` |
| Evitar las cascadas de solicitudes | Ejecutar en paralelo en el padre las solicitudes independientes, con `Promise.all` |

**Errores frecuentes:**
- Llamar a `fetch` fuera de `useEffect` u omitir `[]`, lo que provoca un bucle infinito de solicitudes.
- Marcar como `async` el propio callback de `useEffect` en lugar de definir dentro una función `async`.
- Saltarse la comprobación `if (!response.ok)`, de modo que una respuesta HTTP `404` o `500` acaba en un error confuso al analizar el JSON, o se guarda como si fueran los datos.
- Nombrar un hook personalizado sin el prefijo `use`.

## Pruébalo tú

Generaliza `useSpeakers` en un hook personalizado reutilizable, `useFetch(url)`:

1. Acepta `url` como parámetro y devuelve `{ data, error, loading }`.
2. Añade `url` al array de dependencias de `useEffect`, y vuelve a poner `loading` en `true` y `error` en `null` cada vez que cambie `url`.
3. Llama a `useFetch("/api/speakers")` dentro de `SpeakerList` y comprueba que los estados de carga, de error y de éxito funcionan bien.

Cuando hayas terminado, comprueba lo que has aprendido con el [cuestionario final](../quizzes/final-quiz.md).

Siguiente: [para seguir leyendo](../resources.md).

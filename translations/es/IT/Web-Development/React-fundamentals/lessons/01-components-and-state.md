---
translationOf: c31b59448c4a
title: Componentes, JSX y estado
description: Escribe componentes reutilizables con JSX, renderiza listas dinámicas, gestiona el estado local y levanta el estado compartido.
duration: 30 minutos
---

## ¿Qué es JSX?

JSX te permite escribir un marcado parecido al HTML directamente dentro de archivos de JavaScript. Por debajo, etiquetas como `<button>` o `<h2>` se compilan en llamadas normales a funciones de JavaScript que le dicen a React qué debe mostrar en pantalla.

Con JSX puedes describir tu interfaz, insertar valores de JavaScript entre llaves (`{}`) y combinar componentes pequeños para formar páginas más grandes.

## Crear componentes básicos

Un componente de React es una función de JavaScript cuyo nombre empieza por mayúscula y que devuelve JSX.

### 1. Un componente independiente

`JoinButton` es el tipo de componente más sencillo, una función que devuelve un botón:

```jsx
function JoinButton() {
  return <button type="button">Join Event</button>;
}
```

### 2. Anidar componentes

Puedes colocar componentes dentro de otros componentes, igual que las etiquetas HTML normales:

```jsx
function EventHeader() {
  return (
    <header>
      <h1>React Meetup</h1>
      <JoinButton/>
    </header>
  );
}
```

### 3. Devolver un único elemento raíz

Cada componente debe devolver un solo elemento de nivel superior. Si no quieres añadir al DOM un `<div>` contenedor de más, envuelve los elementos hermanos en un **fragmento** (`<>...</>`):

```jsx
function EventInfo() {
  return (
    <>
      <h2>Saturday Schedule</h2>
      <p>Doors open at 10:00 AM.</p>
    </>
  );
}
```

### 4. Insertar datos dinámicos

Usa llaves (`{}`) para insertar variables de JavaScript en el texto o en los atributos de un elemento:

```jsx
function SpeakerCard({ speaker }) {
  return (
    <article>
      <h2>{speaker.name}</h2>
      <img src={speaker.photoUrl} alt={speaker.name} />
    </article>
  );
}
```

### 5. Renderizado condicional

Como JSX es JavaScript, puedes decidir qué mostrar con un operador ternario (`? :`) o con el AND lógico (`&&`):

```jsx
function TicketArea({ isRegistered }) {
  return isRegistered ? <EventPass/> : <SignupForm/>;
}
```

### 6. Renderizar listas con key

Convierte un array de datos en elementos JSX con `.map()`. Dale a cada elemento una prop `key` única para que React pueda seguir los cambios con precisión:

```jsx
function TopicList({ topics }) {
  const items = topics.map((topic) => (
    <li key={topic.id}>{topic.name}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> Usa como `key` un ID estable de tus datos (como `topic.id`). Evita usar el índice del array cuando se puedan añadir, quitar o reordenar elementos.

## Gestionar el estado con `useState`

Las props llevan datos *a* un componente desde su padre. El **estado** es una memoria que pertenece al propio componente y que se conserva entre renderizados. Llamar a `useState(initialValue)` devuelve dos cosas: el valor actual y una función set para actualizarlo.

```jsx
import { useState } from "react";

function ApplauseButton() {
  const [claps, setClaps] = useState(0);

  return (
    <button type="button" onClick={() => setClaps(claps + 1)}>
      Claps: {claps}
    </button>
  );
}
```

Si renderizas dos componentes `<ApplauseButton />`, cada uno lleva la cuenta de sus propios `claps` por separado.

> [!WARNING]
> Nunca modifiques el estado directamente (como `claps = claps + 1` o `topics.push(newTopic)`). Llama siempre a la función set (`setClaps`, `setTopics`) con un valor nuevo para que React sepa que tiene que volver a renderizar.

## Levantar el estado

Cuando dos componentes hermanos necesitan mostrar los mismos datos cambiantes, sube el estado a su padre común más cercano y pásales como props tanto el valor como el controlador de eventos:

```jsx
import { useState } from "react";

function EventFeedback() {
  const [likes, setLikes] = useState(0);

  function handleLike() {
    setLikes(likes + 1);
  }

  return (
    <section>
      <LikeButton likes={likes} onLike={handleLike} />
      <LikeButton likes={likes} onLike={handleLike} />
    </section>
  );
}

function LikeButton({ likes, onLike }) {
  return (
    <button type="button" onClick={onLike}>
      Helpful ({likes})
    </button>
  );
}
```

Como los dos botones comparten el mismo estado en `EventFeedback`, al hacer clic en cualquiera de ellos se actualizan los dos.

## Campos controlados

En React, los campos de formulario suelen ser **controlados**: el estado guarda el texto actual y `onChange` actualiza ese estado con cada pulsación de tecla.

```jsx
import { useState } from "react";

function BadgeInput() {
  const [badgeName, setBadgeName] = useState("");

  return (
    <>
      <input
        value={badgeName}
        onChange={(e) => setBadgeName(e.target.value)}
        placeholder="Type your badge name"
      />
      <p>Badge preview: {badgeName || "Guest"}</p>
    </>
  );
}
```

Como React controla `badgeName`, puedes validar el campo, darle formato o vaciarlo directamente desde el estado.

## Resumen rápido

1. Los componentes son funciones con nombre en mayúscula que devuelven un único elemento JSX raíz (o un fragmento).
2. Usa `{}` para las expresiones de JavaScript, y `.map()` con una `key` única para las listas.
3. Usa `useState` para los valores que cambian con el tiempo, y actualízalos solo mediante la función set.
4. Levanta el estado a un padre común cuando varios componentes tengan que mantenerse sincronizados.
5. Conecta los campos de formulario al estado con `value` y `onChange`, para que React siga siendo la única fuente de verdad.

## Pruébalo tú

Amplía el ejemplo de `EventFeedback` de arriba:

1. Añade dentro de `EventFeedback` un botón **Reset** que vuelva a poner `likes` a `0`.
2. Añade un `<input type="number">` controlado que permita al usuario elegir el tamaño del incremento (por ejemplo `1`, `2` o `5`) y suma `Number(step)` a `likes` en cada clic.

---
translationOf: 4a686b77158e
title: Cuestionario final
description: Mocks, rutas y obtención de datos. Termina antes las lecciones.
---

## Contar las llamadas

¿Por qué la lección 4 comprueba un callback con `toHaveBeenCalledTimes(1)` y no con `toHaveBeenCalled()`?

- [ ] `toHaveBeenCalled()` solo funciona con mocks creados en `beforeEach`
- [x] `toHaveBeenCalled()` también pasa cuando un solo clic llama a la función dos veces
- [ ] `toHaveBeenCalledTimes(1)` también comprueba los argumentos de la llamada

Explanation: `toHaveBeenCalled()` pasa con cualquier número de llamadas a partir de una, así que un error que ejecutara `onConfirm` dos veces por clic pasaría desapercibido. Para comprobar los argumentos, usa `toHaveBeenCalledWith(...)`.

## Una exportación con nombre

`SeatCounter` pasa de `export default` a `export function SeatCounter`, y ahora `EventSummary` importa `{ SeatCounter }`. ¿Qué tiene que cambiar en el `vi.mock("./SeatCounter", ...)` de la prueba?

- [x] La función de fábrica debe devolver `{ SeatCounter: ... }` en lugar de `{ default: ... }`
- [ ] Nada, porque `vi.mock` sustituye por sí solo todas las exportaciones del archivo
- [ ] La prueba también tiene que importar `SeatCounter`

Explanation: Con una función de fábrica, el archivo simulado exporta exactamente lo que devuelve la fábrica, y nada más. La versión falsa tiene que estar bajo el mismo nombre que importa `EventSummary`.

## Una ruta que falta

Las rutas son `{ path: "/", element: <Home />, errorElement: <ErrorPage /> }` y `{ path: "committee/:name", element: <Member /> }`. ¿Qué ve quien visita `/committee`?

- [ ] La página `Member`, con el nombre vacío
- [ ] La página de inicio
- [x] La página de error

Explanation: `committee/:name` necesita un valor después de `/committee/`, así que `/committee` a secas no coincide con ninguna ruta. Entonces React Router muestra el `errorElement` de la ruta raíz. Para mostrar algo ahí, añade una ruta `"committee"`.

## Link o a

¿Por qué las lecciones usan `<Link to="/committee">` en lugar de `<a href="/committee">` para las páginas de la misma aplicación?

- [ ] Un `<a>` no puede apuntar a una ruta creada con `createBrowserRouter`
- [x] Un `<a>` vuelve a cargar toda la página, lo que restablece el estado de todos los componentes
- [ ] Un `<a>` siempre abre la página en una pestaña nueva

Explanation: Un `<a>` sí llega a la ruta, pero mediante una carga completa de la página: el navegador vuelve a descargarla y React empieza desde cero. `<Link>` cambia la URL y sustituye los componentes sin recargar.

## Un 404 de la API

El servidor responde a `fetch("/api/speakers")` con un `404 Not Found`, y el código no comprueba `response.ok`. ¿Qué pasa?

- [ ] `fetch` rechaza su promesa y el bloque `catch` recibe un error «404»
- [x] `fetch` resuelve su promesa y el código sigue hasta `response.json()` como si la solicitud hubiera funcionado
- [ ] React muestra su propia página de error

Explanation: `fetch` solo rechaza su promesa cuando no llega ninguna respuesta, por ejemplo cuando la red no funciona. Un `404` o un `500` siguen siendo una respuesta. Sin la comprobación, el código intenta leer la página de error como JSON, lo que falla con un error de análisis confuso, o la guarda como si fueran los datos.

## Una cascada

`EventPage` carga un evento y solo renderiza `<SessionList />` cuando el evento ha llegado. Después, `SessionList` carga las sesiones en su propio efecto. ¿Qué falla y cómo se arregla?

- [ ] Las dos solicitudes se ejecutan a la vez y se sobrescriben el estado la una a la otra, así que `SessionList` necesita su propio indicador `loading`
- [x] La solicitud de las sesiones espera a la del evento, así que inicia las dos en `EventPage` con `Promise.all` y pasa las sesiones hacia abajo como prop
- [ ] `SessionList` se renderiza antes de que llegue el evento y falla, así que envuélvelo en un bloque `try`

Explanation: La segunda solicitud no puede empezar hasta que termine la primera y se haya renderizado `SessionList`, así que las dos esperas se suman. Cuando las solicitudes no dependen la una de la otra, iniciar las dos en el padre hace que la página solo espere lo que tarde la más lenta.

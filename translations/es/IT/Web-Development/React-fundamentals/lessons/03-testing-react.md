---
translationOf: 10ce397035be
title: Pruebas de componentes de React
description: Escribe pruebas de interfaz fiables con Vitest, React Testing Library, consultas accesibles y user-event.
duration: 35 minutos
---

## 1. Por qué probar la interfaz

Las pruebas que solo verifican la lógica auxiliar pueden seguir en verde aunque la pantalla esté rota: aparece la etiqueta equivocada, o hacer clic en un botón no hace nada. Las pruebas de interfaz comprueban lo que un usuario realmente **ve** y puede **hacer**, y detectan las regresiones antes de que lleguen a producción.

## 2. Las herramientas de pruebas

| Herramienta | Función |
|------|------|
| **Vitest** | El ejecutor de pruebas. Encuentra los archivos de prueba, los ejecuta e informa de si pasan o fallan. Lee el mismo `vite.config.js` que tu aplicación. |
| **React Testing Library (RTL)** | Renderiza componentes en las pruebas y ofrece consultas que imitan la forma en que los usuarios encuentran los elementos. |
| **jsdom** | Un entorno DOM en memoria. No se abre nada en pantalla, así que las pruebas se ejecutan rápido. |
| **jest-dom** | Matchers adicionales para el DOM, como `toBeInTheDocument()` y `toHaveValue()`. |
| **user-event** | Simula de forma realista la escritura, los clics y las interacciones con el teclado. |

## 3. Instalar las herramientas

Un proyecto nuevo de Vite no incluye ninguna de estas herramientas. Instálalas en el proyecto `react-practice` de la introducción del curso:

```bash
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Después, añade una sección `test` a `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
```

- **`environment: "jsdom"`** da a las pruebas un DOM en el que renderizar.
- **`globals: true`** permite que React Testing Library encuentre el `afterEach` de Vitest, para que pueda eliminar lo que ha renderizado cada prueba. Sin esta opción, los elementos de una prueba siguen ahí en la siguiente, y una consulta como `getByRole("button")` encuentra varios.
- **`setupFiles`** ejecuta un archivo antes de las pruebas.

Crea `src/setupTests.js` con una sola línea. Añade los matchers de jest-dom, como `toBeInTheDocument()`:

```js
import "@testing-library/jest-dom/vitest";
```

Por último, añade `"test": "vitest"` a los `scripts` de `package.json`. Ahora `npm test` ejecuta todos los archivos cuyo nombre termina en `.test.jsx`, y los vuelve a ejecutar cada vez que guardas. Pulsa `q` para detenerlo.

## 4. Anatomía de una prueba: renderizar, encontrar, comprobar

Fíjate en este pequeño componente, que alterna entre editar un apodo y mostrarlo:

```jsx
import { useState } from "react";

function Nickname() {
  const [nickname, setNickname] = useState("");
  const [isEditing, setIsEditing] = useState(true);

  return isEditing ? (
    <>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <button onClick={() => setIsEditing(false)}>Save</button>
    </>
  ) : (
    <>
      <p>{nickname}</p>
      <button onClick={() => setIsEditing(true)}>Edit</button>
    </>
  );
}

export default Nickname;
```

Esta es su prueba de interfaz:

```jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Nickname from "./Nickname";

describe("Nickname", () => {
  it("shows the saved nickname, then the input again on Edit", async () => {
    const user = userEvent.setup();
    render(<Nickname />);

    await user.type(screen.getByRole("textbox"), "Ali");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Ali")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox")).toHaveValue("Ali");
  });
});
```

- **`describe` / `it`:** agrupan pruebas relacionadas y dan nombre a cada escenario.
- **`render`:** monta el componente en `jsdom`.
- **`screen`:** ofrece funciones de consulta para encontrar los elementos renderizados.
- **`expect`:** expresa lo que debe cumplirse.
- **`async` / `await`:** las interacciones del usuario devuelven promesas, así que usa siempre `await` con ellas.
- **Un renderizado nuevo en cada prueba:** con `globals: true`, RTL limpia el DOM después de cada prueba, así que cada prueba renderiza su propia instancia nueva.

## 5. Consultas: encontrar elementos

| Consulta | Comportamiento | Úsala para |
|-------|----------|------------|
| `getBy...` | Devuelve un elemento; **lanza un error si no existe** | Elementos que ya deberían estar presentes |
| `queryBy...` | Devuelve `null` si no existe | Comprobar que un elemento **no está** |
| `findBy...` | Devuelve una promesa y espera a que aparezca el elemento | Interfaz asíncrona, como datos que llegan después de una solicitud |

> [!TIP]
> Da preferencia a las consultas `ByRole` con un nombre accesible, por ejemplo `getByRole("button", { name: "Save" })`. Reflejan cómo navegan por tu aplicación tanto las personas que ven la pantalla como los lectores de pantalla, y detectan automáticamente problemas de accesibilidad. Deja `getByTestId` como último recurso.

**Dónde se producen los fallos:** si alguien cambia el texto del botón de `"Save"` a `"Submit"` y la prueba sigue consultando `getByRole("button", { name: "Save" })`, la prueba falla justo en la línea de la consulta, antes de llegar a `expect`.

## 6. Matchers habituales

| Matcher | Úsalo para |
|---------|------------|
| `toBeInTheDocument()` | Verificar que un elemento existe en el DOM |
| `toHaveTextContent("Save")` | Comprobar el texto visible dentro de un elemento (como un encabezado o un botón) |
| `toHaveValue("Ali")` | Comprobar el valor de un `input`, `select` o `textarea` |
| `.textContent` con `toMatch(/regex/i)` | Buscar texto con una expresión regular (`i` no distingue entre mayúsculas y minúsculas) |

## 7. Simular eventos del usuario

```jsx
const user = userEvent.setup();
await user.type(input, "Ali");
await user.click(button);
```

- Llama a `userEvent.setup()` al principio de la prueba, antes de renderizar.
- Todos los métodos `user.*` devuelven una promesa, así que marca la función de la prueba como `async` y usa `await` en cada acción.

## 8. Snapshots

Una prueba de snapshot (instantánea) guarda en el disco el HTML renderizado y compara los renderizados futuros con esa salida guardada.

> [!WARNING]
> Usa los snapshots con moderación. Pueden pasar aunque la interfaz ya estuviera rota cuando se guardó el snapshot (un **falso negativo**) y fallar por retoques inofensivos, como un cambio de puntuación o de etiqueta HTML (un **falso positivo**), y eso hace que dejes de confiar en tu batería de pruebas.

## 9. Resumen rápido

1. Las pruebas de interfaz comprueban lo que los usuarios ven y hacen, no los detalles internos de la implementación.
2. Toda prueba sigue tres pasos: **renderizar**, **encontrar** y **comprobar**.
3. Da preferencia a `getByRole` con un nombre; usa `queryBy` para comprobar una ausencia y `findBy` para los elementos asíncronos.
4. Usa siempre `await` con las interacciones de `userEvent` dentro de una prueba `async`.
5. Reduce los snapshots al mínimo y da preferencia a aserciones concretas sobre el comportamiento.

## Pruébalo tú

Escribe una segunda prueba `it(...)` dentro de `describe("Nickname", ...)` que verifique el estado inicial:

1. Renderiza `<Nickname />`.
2. Comprueba que el botón `"Save"` está en el documento.
3. Usa `screen.queryByRole("button", { name: "Edit" })` con `.not.toBeInTheDocument()` para confirmar que el botón `"Edit"` está oculto hasta que el usuario guarda.

Cuando termines, comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

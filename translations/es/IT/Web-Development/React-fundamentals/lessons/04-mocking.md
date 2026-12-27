---
translationOf: 52a5d1dcc89d
title: Mocks de callbacks y componentes
description: Aísla las pruebas de componentes espiando las props de callback con vi.fn() y sustituyendo los componentes hijos con vi.mock().
duration: 35 minutos
---

## 1. ¿Qué es un mock?

Cuando pruebas un componente de React, quieres comprobar **un solo comportamiento** sin depender del resto de la aplicación. Un **mock** sustituye una dependencia real, como una función callback del padre o un componente hijo pesado, por una versión falsa y sencilla que controla tu prueba.

Hay dos tipos habituales de mocks:

- **Mock de un callback (`vi.fn()`):** un botón recibe de su padre una función `onConfirm`. A la prueba no le importa si el padre guarda algo en un servidor o cierra una ventana modal, solo que al hacer clic en el botón **se llame a `onConfirm` en el momento adecuado**.
- **Mock de un componente hijo (`vi.mock()`):** si un componente renderiza un widget hijo complejo (como un gráfico o un mapa de asientos en directo), sustituir ese hijo por un marcador mínimo te permite probar el padre de forma limpia y aislada.

> [!NOTE]
> Usa `vi.mock()` solo cuando un hijo estorbe de verdad. Con componentes pequeños y sencillos, renderizar juntos el padre y el hijo reales da más confianza.

## 2. Probar un callback con `vi.fn()`

Este es un botón para confirmar la asistencia (RSVP) en la página de un evento. No tiene estado propio: simplemente llama a `onConfirm` cuando se hace clic en él:

```jsx
// RsvpButton.jsx
export function RsvpButton({ onConfirm }) {
  return (
    <button type="button" onClick={onConfirm}>
      Confirm RSVP
    </button>
  );
}
```

`vi.fn()` de Vitest crea una **función espía** que por defecto no hace nada, pero registra todas las llamadas que recibe:

```jsx
// RsvpButton.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpButton } from "./RsvpButton";

describe("RsvpButton", () => {
  it("renders a button labeled 'Confirm RSVP'", () => {
    // Pass an empty function because this test only checks the rendered button
    render(<RsvpButton onConfirm={() => {}} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    expect(button).toBeInTheDocument();
  });

  it("calls onConfirm once when clicked", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(<RsvpButton onConfirm={onConfirm} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    await user.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("does not call onConfirm before being clicked", () => {
    const onConfirm = vi.fn();

    render(<RsvpButton onConfirm={onConfirm} />);

    expect(onConfirm).not.toHaveBeenCalled();
  });
});
```

**Qué verifican estas tres pruebas:**
1. **Renderizado:** el botón aparece con la etiqueta accesible esperada.
2. **Comportamiento:** hacer clic llama a `onConfirm` una vez.
3. **Sin llamadas accidentales:** montar el botón sin más no dispara `onConfirm` (así se detectan errores como escribir por descuido `onClick={onConfirm()}`).

> [!TIP]
> Da preferencia a `toHaveBeenCalledTimes(1)` frente a `toHaveBeenCalled()`. `toHaveBeenCalled()` pasa con *cualquier* número de llamadas a partir de 1, así que un error que disparara `onConfirm` dos veces con un solo clic pasaría desapercibido.

### Buenas prácticas de configuración

- **Crea un `vi.fn()` nuevo dentro de cada prueba** para que los recuentos de llamadas de una prueba nunca se filtren a otra.
- **Llama a `userEvent.setup()` antes de `render(...)`.**
- **Mantén `render` y `userEvent` dentro de cada prueba** (o en una pequeña función auxiliar que llames dentro de cada prueba) en lugar de en `beforeEach`.

## 3. Mock de un componente hijo con `vi.mock()`

Imagina que `EventSummary` muestra un encabezado y pasa `seatsLeft` a un componente complejo, `SeatCounter`:

```jsx
// EventSummary.jsx
import SeatCounter from "./SeatCounter";

export function EventSummary({ title, seatsLeft }) {
  return (
    <section>
      <h1>{title}</h1>
      <SeatCounter seatsLeft={seatsLeft} />
    </section>
  );
}
```

Puedes sustituir `./SeatCounter` por una versión falsa diminuta, de modo que la prueba solo compruebe que `EventSummary` renderiza su título y pasa la prop `seatsLeft` correcta:

```jsx
// EventSummary.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventSummary } from "./EventSummary";

// Replace the default export with a minimal stand-in component
vi.mock("./SeatCounter", () => ({
  default: ({ seatsLeft }) => (
    <div data-testid="mock-seats">{seatsLeft} seats remaining</div>
  ),
}));

describe("EventSummary", () => {
  it("renders the event title and passes seatsLeft to SeatCounter", () => {
    render(<EventSummary title="React Meetup" seatsLeft={12} />);

    expect(
      screen.getByRole("heading", { name: "React Meetup" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-seats")).toHaveTextContent(
      "12 seats remaining"
    );
  });
});
```

La función de fábrica del mock devuelve `{ default: ... }` porque `SeatCounter` usa una exportación por defecto. Si un hijo usa una exportación con nombre (`export function SeatCounter`), devuelve `{ SeatCounter: ... }`.

## 4. Arrange, Act, Assert

Organiza cada prueba en tres fases claras:

| Fase | Propósito | Ejemplo de la prueba 2 |
|-------|---------|---------------------|
| **Arrange** (preparar) | Configurar los mocks, la sesión de user-event, la interfaz renderizada y las consultas de elementos | `vi.fn()`, `userEvent.setup()`, `render(...)`, `screen.getByRole(...)` |
| **Act** (actuar) | Realizar la acción del usuario | `await user.click(button)` |
| **Assert** (afirmar) | Comprobar el resultado | `expect(onConfirm).toHaveBeenCalledTimes(1)` |

## 5. Resumen rápido

1. Un mock sustituye una dependencia real por una versión falsa y sencilla para que las pruebas se mantengan centradas.
2. `vi.fn()` crea una función espía que registra si se la ha llamado y cuántas veces.
3. Verifica tanto que un callback se dispara con la interacción como que no se dispara al montar el componente.
4. Usa `toHaveBeenCalledTimes(n)` para comprobar el número exacto de llamadas.
5. Crea los mocks y llama a `userEvent.setup()` dentro de cada prueba para no compartir estado entre ellas.
6. Usa `vi.mock()` con moderación para aislar un padre de un hijo complejo, respetando el tipo de exportación del hijo.
7. Organiza cada prueba en torno a **Arrange, Act, Assert**.

## Pruébalo tú

Modifica `RsvpButton` para que acepte una prop `disabled` (`<button type="button" onClick={onConfirm} disabled={disabled}>`). Después, añade una prueba con `vi.fn()` y `userEvent` que haga clic en un `RsvpButton` desactivado y confirme que:

1. El botón está desactivado (`expect(button).toBeDisabled()`).
2. `onConfirm` se ha llamado **0 veces** (`expect(onConfirm).not.toHaveBeenCalled()`).

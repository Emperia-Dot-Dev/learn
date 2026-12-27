---
translationOf: 013e7660490f
title: Comprueba lo que has entendido
description: Cinco preguntas sobre componentes, estado, efectos y pruebas.
---

## Question 1

En `<LikeButton likes="{likes}" />`, ¿qué recibe `LikeButton` en su prop `likes`?

- [ ] El número actual de «me gusta»
- [x] El texto `{likes}`, con las llaves incluidas
- [ ] Nada: React informa de un error de sintaxis

Explanation: Las comillas hacen que una prop sea una cadena, y las llaves hacen que sea una expresión de JavaScript. Dentro de las comillas, las llaves son caracteres normales, así que el botón muestra `{likes}` en lugar de un número. Para pasar el valor, escribe `likes={likes}`.

## Question 2

Una página renderiza dos componentes `<ApplauseButton />`. Haces clic tres veces en el primero. ¿Qué muestran?

- [ ] Los dos muestran `Claps: 3`, porque son el mismo componente
- [x] El primero muestra `Claps: 3`, y el segundo, `Claps: 0`
- [ ] Los dos siguen mostrando `Claps: 0`, porque los cambios de estado necesitan recargar la página

Explanation: Cada componente renderizado tiene su propio estado, aunque los dos procedan de la misma función. Para que dos componentes muestren el mismo valor, levanta el estado a su padre común y pásalo hacia abajo como prop.

## Question 3

Un efecto inicia un temporizador con `setInterval`, tiene `[]` como dependencias y no devuelve ninguna función de limpieza. En desarrollo, dentro de `<StrictMode>`, ¿qué hace el temporizador?

- [ ] Cuenta un segundo por segundo, porque `[]` ejecuta el efecto solo una vez
- [x] Cuenta dos segundos por segundo
- [ ] No arranca, porque `<StrictMode>` bloquea los temporizadores

Explanation: En desarrollo, `<StrictMode>` monta el componente, lo desmonta y lo vuelve a montar. El efecto se ejecuta dos veces y, como nada detiene el primer temporizador, dos temporizadores actualizan el mismo estado. Devolver `() => clearInterval(timerId)` desde el efecto lo soluciona, tanto en desarrollo como en producción.

## Question 4

¿Cuáles de estas tareas corresponden a un `useEffect`?

- [x] Actualizar `document.title` cuando cambia `eventTitle`
- [x] Escuchar el evento `resize` de la ventana
- [ ] Calcular `totalCost` a partir de `ticketPrice` y `ticketCount`
- [ ] Enviar un formulario cuando el usuario hace clic en Register

Explanation: Un efecto mantiene un componente sincronizado con algo externo a React, como la pestaña del navegador o la ventana. Un valor que puedes calcular a partir de las props o del estado se calcula durante el renderizado, y lo que hace el usuario corresponde a un controlador de eventos.

## Question 5

Quieres comprobar que el botón Edit todavía no está en pantalla. ¿Qué consulta pasas a `expect(...).not.toBeInTheDocument()`?

- [ ] `screen.getByRole("button", { name: "Edit" })`
- [x] `screen.queryByRole("button", { name: "Edit" })`
- [ ] `screen.findByRole("button", { name: "Edit" })`

Explanation: `getByRole` lanza un error cuando nada coincide, así que la prueba falla antes de que se ejecute `expect`. `findByRole` sirve para esperar a que aparezca un elemento: devuelve una promesa, no un elemento, y la promesa falla si el elemento no llega nunca. `queryByRole` devuelve `null`, y `null` no está en el documento.

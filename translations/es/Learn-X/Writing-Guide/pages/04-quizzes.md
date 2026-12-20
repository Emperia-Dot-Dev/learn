---
translationOf: 465921b6066a
title: Cuestionarios
---

# Cuestionarios

Un cuestionario es un archivo Markdown con casillas. Learn X lo convierte en un cuestionario interactivo con correcciones, puntuación y la posibilidad de volver a intentarlo.

```markdown title="quizzes/quiz.md"
---
title: Docker basics
---

## Question 1

Which command lists running containers?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker pull`

Explanation: `docker ps` shows running containers only.
```

## Las reglas

1. Cada pregunta empieza con un encabezado (`##`).
2. El texto que hay entre el encabezado y las respuestas es la pregunta. Puede contener código, fórmulas e imágenes.
3. Las respuestas son una lista de casillas. Marca las correctas con `[x]`.
4. Todo lo que va después de las respuestas es la explicación. Es opcional, y es la parte más útil.

Si marcas más de una respuesta como correcta, quien responda verá un aviso para seleccionar todas las respuestas correctas. En ese caso hay que acertar la combinación exacta.

## Dónde ponerlo

| Archivo | Resultado |
| --- | --- |
| `quiz.md` junto a `course.md` | Un cuestionario al final del curso |
| `quizzes/anything.md` | Lo mismo, para varios cuestionarios |
| `modules/02-networking/quiz.md` | Un cuestionario entre las lecciones |
| `quiz.md` solo en su propia carpeta | Un cuestionario independiente |

En `modules/`, el nombre del archivo debe ser `quiz.md` o terminar en `-quiz.md`.

## Escribir buenas preguntas

- **Pregunta por la comprensión, no por las palabras exactas.** «¿Qué pasa si...?» es mejor que «¿Cuál es la definición de...?».
- **Haz que las respuestas incorrectas sean verosímiles.** Las mejores son errores que la gente comete de verdad.
- **Explica el motivo, y también por qué la respuesta tentadora es incorrecta.** Ahí es donde se aprende.

Nadie recibe las respuestas antes de enviar las suyas. Por supuesto, se pueden ver en la fuente en GitHub: esto es para practicar, no para examinar.

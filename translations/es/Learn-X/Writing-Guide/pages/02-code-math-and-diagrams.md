---
translationOf: d26cc1babb91
title: Código, matemáticas y diagramas
---

# Código, matemáticas y diagramas

## Código

Escribe el nombre del lenguaje después de las comillas invertidas de apertura para que el código tenga colores:

````markdown
```python
print("Hello")
```
````

```python
print("Hello")
```

Añade un nombre de archivo con `title` y resalta líneas con sus números entre llaves:

````markdown
```python title="greet.py" {2}
def greet(name):
    return f"Hello, {name}!"
```
````

```python title="greet.py" {2}
def greet(name):
    return f"Hello, {name}!"
```

Para sesiones de terminal que incluyen la salida, usa `console`. Quienes leen copian los comandos, así que omite el `$` en los bloques que solo contienen comandos.

```console
$ python greet.py
Hello, Amira!
```

## Matemáticas

Escribe LaTeX entre signos de dólar simples para una fórmula dentro del texto, y entre signos de dólar dobles, en sus propias líneas, para una fórmula destacada.

```markdown
Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$
```

La identidad de Euler, $e^{i\pi} + 1 = 0$, se deduce de

$$
e^{ix} = \cos x + i \sin x
$$

Usa `\$` para un signo de dólar que solo indica dinero: \$5.

> [!NOTE]
> Las fórmulas las dibuja KaTeX, que admite la mayor parte del modo matemático de LaTeX. La [lista de funciones admitidas](https://katex.org/docs/supported) muestra lo que hay disponible.

## Diagramas

Un bloque de código `mermaid` se convierte en un diagrama. La versión en texto se puede seguir editando, y cualquiera puede sugerir una corrección.

````markdown
```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```
````

```mermaid
flowchart LR
    Idea --> Draft[Borrador] --> Review[Revisión] --> Published[Publicado]
    Review -- se piden cambios --> Draft
```

Los diagramas de flujo, de secuencia, de estados y otros se describen en la [documentación de Mermaid](https://mermaid.js.org/intro/).

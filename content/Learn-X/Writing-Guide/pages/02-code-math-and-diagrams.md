---
title: Code, math and diagrams
---

# Code, math and diagrams

## Code

Name the language after the opening backticks to get colours:

````markdown
```python
print("Hello")
```
````

```python
print("Hello")
```

Add a file name with `title`, and point at lines with their numbers in braces:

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

For terminal sessions with output, use `console`. Readers copy commands, so leave out the `$` in blocks that contain only commands.

```console
$ python greet.py
Hello, Amira!
```

## Math

Write LaTeX between single dollar signs for a formula in the text, and between double dollar signs on their own lines for a displayed one.

```markdown
Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$
```

Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$

Use `\$` for a dollar sign that is just money: \$5.

> [!NOTE]
> Formulas are drawn by KaTeX, which supports most of LaTeX's math mode. The [list of supported functions](https://katex.org/docs/supported) shows what is available.

## Diagrams

A `mermaid` code block becomes a diagram. The text version stays editable, and everyone can suggest a correction.

````markdown
```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```
````

```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```

Flowcharts, sequence diagrams, state diagrams and others are described in the [Mermaid documentation](https://mermaid.js.org/intro/).

---
translationOf: d26cc1babb91
title: Code, Formeln und Diagramme
---

# Code, Formeln und Diagramme

## Code

Nenne nach den öffnenden Backticks die Sprache, dann wird der Code farbig:

````markdown
```python
print("Hello")
```
````

```python
print("Hello")
```

Mit `title` fügst du einen Dateinamen hinzu, und mit Zeilennummern in geschweiften Klammern hebst du Zeilen hervor:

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

Für Terminalsitzungen mit Ausgabe verwendest du `console`. Weil viele die Befehle kopieren, lass das `$` in Blöcken weg, die nur Befehle enthalten.

```console
$ python greet.py
Hello, Amira!
```

## Formeln

Schreib LaTeX zwischen einfache Dollarzeichen für eine Formel im Text und zwischen doppelte Dollarzeichen auf eigenen Zeilen für eine abgesetzte Formel.

```markdown
Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$
```

Die Eulersche Identität, $e^{i\pi} + 1 = 0$, folgt aus

$$
e^{ix} = \cos x + i \sin x
$$

Für ein Dollarzeichen, das nur Geld meint, schreibst du `\$`: 5 \$.

> [!NOTE]
> Die Formeln zeichnet KaTeX, das den größten Teil des Mathematikmodus von LaTeX unterstützt. Die [Liste der unterstützten Funktionen](https://katex.org/docs/supported) zeigt, was verfügbar ist.

## Diagramme

Aus einem Codeblock mit der Sprache `mermaid` wird ein Diagramm. Die Textfassung bleibt bearbeitbar, und alle können eine Korrektur vorschlagen.

````markdown
```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```
````

```mermaid
flowchart LR
    Idea[Idee] --> Draft[Entwurf] --> Review[Prüfung] --> Published[Veröffentlicht]
    Review -- Änderungen erbeten --> Draft
```

Flussdiagramme, Sequenzdiagramme, Zustandsdiagramme und weitere Arten sind in der [Mermaid-Dokumentation](https://mermaid.js.org/intro/) beschrieben.

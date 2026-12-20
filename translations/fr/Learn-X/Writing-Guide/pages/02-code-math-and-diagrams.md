---
translationOf: d26cc1babb91
title: Code, formules et diagrammes
---

# Code, formules et diagrammes

## Code

Indiquez le langage après les accents graves d’ouverture pour obtenir des couleurs :

````markdown
```python
print("Hello")
```
````

```python
print("Hello")
```

Ajoutez un nom de fichier avec `title`, et attirez l’attention sur des lignes en mettant leurs numéros entre accolades :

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

Pour une session de terminal avec sa sortie, utilisez `console`. Les lecteurs copient les commandes : ne mettez donc pas le `$` dans les blocs qui ne contiennent que des commandes.

```console
$ python greet.py
Hello, Amira!
```

## Formules

Écrivez du LaTeX entre des signes dollar simples pour une formule dans le texte, et entre des doubles signes dollar placés sur leurs propres lignes pour une formule isolée.

```markdown
Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$
```

L’identité d’Euler, $e^{i\pi} + 1 = 0$, découle de

$$
e^{ix} = \cos x + i \sin x
$$

Utilisez `\$` pour un signe dollar qui désigne simplement de l’argent : 5 \$.

> [!NOTE]
> Les formules sont dessinées par KaTeX, qui prend en charge la majeure partie du mode mathématique de LaTeX. La [liste des fonctions prises en charge](https://katex.org/docs/supported) montre ce qui est disponible.

## Diagrammes

Un bloc de code `mermaid` devient un diagramme. La version texte reste modifiable, et tout le monde peut proposer une correction.

````markdown
```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```
````

```mermaid
flowchart LR
    Idea[Idée] --> Draft[Brouillon] --> Review[Relecture] --> Published[Publié]
    Review -- changements demandés --> Draft
```

Les organigrammes, les diagrammes de séquence, les diagrammes d’états et bien d’autres sont décrits dans la [documentation de Mermaid](https://mermaid.js.org/intro/).

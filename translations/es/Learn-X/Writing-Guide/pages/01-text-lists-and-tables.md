---
translationOf: f24cb5e49cf3
title: Texto, listas y tablas
---

# Texto, listas y tablas

## Párrafos y énfasis

Deja una línea vacía entre párrafos. Usa `**bold**` (negrita) para los **términos clave** y `*italics*` (cursiva) para dar *énfasis*. Pon los comandos, los nombres de archivo y el código entre comillas invertidas: `` `docker ps` `` se convierte en `docker ps`.

## Encabezados

Usa `##` para las secciones y `###` para las partes de una sección. Con ellos se forma el índice de la derecha. El único `#`, al principio del archivo, es el título de la página.

```markdown
# Page title

## A section

### A part of that section
```

## Listas

```markdown
- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do
```

- Un punto
- Otro punto
  - Un detalle, con una sangría de dos espacios

1. Primer paso
2. Segundo paso

- [x] Hecho
- [ ] Todavía por hacer

## Tablas

```markdown
| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |
```

| Fruta | Precio |
| --- | ---: |
| Manzana | 1,20 |
| Higo | 0,80 |

Los dos puntos a la derecha de los guiones alinean la columna a la derecha. Las columnas de tu archivo no tienen que estar alineadas.

## Avisos

Úsalos para lo que nadie debe pasar por alto. Con más de dos en una página pierden su efecto.

```markdown
> [!TIP]
> Something that makes life easier.
```

> [!NOTE]
> Información adicional, útil incluso en una lectura rápida.

> [!TIP]
> Algo que facilita la vida.

> [!IMPORTANT]
> Necesario para que los pasos funcionen.

> [!WARNING]
> Es fácil equivocarse, y las consecuencias son molestas.

> [!CAUTION]
> Puede destruir datos o causar daños.

## Citas y notas al pie

```markdown
> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.
```

> Los programas deben escribirse para que los lean las personas.

Una afirmación que necesita una fuente.[^sicp]

[^sicp]: Abelson y Sussman, *Structure and Interpretation of Computer Programs*.

## Ocultar una solución

```markdown
<details>
<summary>Solution</summary>

Any Markdown works here.

</details>
```

<details>
<summary>Solución</summary>

Aquí funciona cualquier Markdown. Conserva las líneas vacías que lo rodean.

</details>

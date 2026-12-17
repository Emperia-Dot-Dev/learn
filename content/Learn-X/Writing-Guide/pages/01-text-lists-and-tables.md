---
title: Text, lists and tables
---

# Text, lists and tables

## Paragraphs and emphasis

Leave an empty line between paragraphs. Use `**bold**` for **key terms** and `*italics*` for *stress*. Put commands, file names and code in backticks: `` `docker ps` `` becomes `docker ps`.

## Headings

Use `##` for sections and `###` for parts of a section. They build the table of contents on the right. The single `#` at the top of a file is the page title.

```markdown
# Page title

## A section

### A part of that section
```

## Lists

```markdown
- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do
```

- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do

## Tables

```markdown
| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |
```

| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |

A colon on the right of the dashes aligns the column to the right. The columns in your file do not have to line up.

## Callouts

Use these for things a reader must not miss. More than two on a page and they lose their effect.

```markdown
> [!TIP]
> Something that makes life easier.
```

> [!NOTE]
> Extra information that is useful even when skimming.

> [!TIP]
> Something that makes life easier.

> [!IMPORTANT]
> Needed for the steps to work.

> [!WARNING]
> Easy to get wrong, with annoying results.

> [!CAUTION]
> Can destroy data or cause harm.

## Quotes and footnotes

```markdown
> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.
```

> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.

## Hiding a solution

```markdown
<details>
<summary>Solution</summary>

Any Markdown works here.

</details>
```

<details>
<summary>Solution</summary>

Any Markdown works here. Keep the empty lines around it.

</details>

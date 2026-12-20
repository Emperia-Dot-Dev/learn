---
translationOf: f24cb5e49cf3
title: Text, Listen und Tabellen
---

# Text, Listen und Tabellen

## Absätze und Hervorhebungen

Lass zwischen Absätzen eine Zeile leer. Verwende `**bold**` für **Schlüsselbegriffe** und `*italics*` für *Betonung*. Setze Befehle, Dateinamen und Code in Backticks: Aus `` `docker ps` `` wird `docker ps`.

## Überschriften

Verwende `##` für Abschnitte und `###` für Teile eines Abschnitts. Aus ihnen entsteht das Inhaltsverzeichnis auf der rechten Seite. Das einzelne `#` am Anfang einer Datei ist der Seitentitel.

```markdown
# Page title

## A section

### A part of that section
```

## Listen

```markdown
- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do
```

- Ein Punkt
- Noch ein Punkt
  - Ein Detail, mit zwei Leerzeichen eingerückt

1. Erster Schritt
2. Zweiter Schritt

- [x] Erledigt
- [ ] Noch offen

## Tabellen

```markdown
| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |
```

| Obst | Preis |
| --- | ---: |
| Apfel | 1,20 |
| Feige | 0,80 |

Ein Doppelpunkt rechts von den Strichen richtet die Spalte rechtsbündig aus. In deiner Datei müssen die Spalten nicht genau untereinanderstehen.

## Hinweiskästen

Verwende sie für Dinge, die niemand übersehen darf. Bei mehr als zwei auf einer Seite verlieren sie ihre Wirkung.

```markdown
> [!TIP]
> Something that makes life easier.
```

> [!NOTE]
> Zusatzinformationen, die auch beim Überfliegen nützlich sind.

> [!TIP]
> Etwas, das das Leben leichter macht.

> [!IMPORTANT]
> Nötig, damit die Schritte funktionieren.

> [!WARNING]
> Hier macht man leicht etwas falsch, mit ärgerlichen Folgen.

> [!CAUTION]
> Kann Daten zerstören oder Schaden anrichten.

## Zitate und Fußnoten

```markdown
> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.
```

> Programme müssen so geschrieben werden, dass Menschen sie lesen können.

Eine Behauptung, die eine Quelle braucht.[^sicp]

[^sicp]: Abelson und Sussman, *Structure and Interpretation of Computer Programs*.

## Eine Lösung verstecken

```markdown
<details>
<summary>Solution</summary>

Any Markdown works here.

</details>
```

<details>
<summary>Lösung</summary>

Hier funktioniert jedes Markdown. Behalte die Leerzeilen davor und danach bei.

</details>

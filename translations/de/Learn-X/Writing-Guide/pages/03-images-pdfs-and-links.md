---
translationOf: 3442cad6bf07
title: Bilder, PDFs und Links
---

# Bilder, PDFs und Links

## Bilder

Speichere das Bild im Ordner deines Beitrags und verlinke es mit einem Pfad relativ zu der Datei, an der du gerade schreibst:

```markdown
![A pull request with a green "Checks passed" label](images/checks-passed.png)
```

Der Text in den eckigen Klammern wird Menschen vorgelesen, die das Bild nicht sehen können, und erscheint, wenn es nicht geladen werden kann. Beschreibe, was auf dem Bild wichtig ist, und nicht, dass es ein Bild ist.

Screenshots sehen als PNG am besten aus, Fotos als JPEG oder WebP und Diagramme als SVG oder Mermaid.

## PDFs

Leg ein PDF an eine beliebige Stelle im Ordner deines Beitrags. Es bekommt eine Seite mit PDF-Anzeige und Download-Button und erscheint in der Seitenleiste. Der Dateiname wird zum Titel, also ist `Exam-2024-Solutions.pdf` besser als `scan_003(1).pdf`.

Verlinke es wie jede andere Datei:

```markdown
Practise with the [exercise sheet](exercises.pdf).
```

> [!IMPORTANT]
> Füge nur PDFs hinzu, die du selbst geschrieben hast oder deren Lizenz die Weitergabe erlaubt. Was man kostenlos herunterladen darf, darf man nicht automatisch auch weiterverbreiten. Gib die Lizenz im Frontmatter deiner Startdatei an.

## Andere Dateien

Quellcode und Datendateien, zum Beispiel `.py`, `.csv`, `.ipynb` oder `.yaml`, werden zum Herunterladen angeboten. Archive und Programme nehmen wir nicht an, weil sie in einem Pull Request niemand prüfen kann.

## Links

Verlinke andere Seiten der Bibliothek über ihre Datei, genau wie auf GitHub:

```markdown
See the [Docker course](../../../IT/DevOps/Docker/course.md).
```

Sieh dir den [Docker-Kurs](../../../IT/DevOps/Docker/course.md) an.

Solche Links funktionieren auf GitHub genauso wie hier, und die automatische Prüfung sagt dir, wenn einer ins Leere führt. Schreib Linktexte, die für sich allein verständlich sind: „der Docker-Kurs“, nicht „hier klicken“.

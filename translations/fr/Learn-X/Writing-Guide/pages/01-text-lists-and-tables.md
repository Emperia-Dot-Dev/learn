---
translationOf: f24cb5e49cf3
title: Texte, listes et tableaux
---

# Texte, listes et tableaux

## Paragraphes et mise en valeur

Laissez une ligne vide entre les paragraphes. Utilisez `**bold**` pour les **termes clés** et `*italics*` pour *insister*. Mettez les commandes, les noms de fichiers et le code entre accents graves : `` `docker ps` `` devient `docker ps`.

## Titres

Utilisez `##` pour les sections et `###` pour les parties d’une section. Ils forment la table des matières à droite. Le `#` unique en haut d’un fichier est le titre de la page.

```markdown
# Page title

## A section

### A part of that section
```

## Listes

```markdown
- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do
```

- Un point
- Un autre point
  - Un détail, en retrait de deux espaces

1. Première étape
2. Deuxième étape

- [x] Fait
- [ ] Encore à faire

## Tableaux

```markdown
| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |
```

| Fruit | Prix |
| --- | ---: |
| Pomme | 1,20 |
| Figue | 0,80 |

Un deux-points à droite des tirets aligne la colonne à droite. Dans votre fichier, les colonnes n’ont pas besoin d’être alignées.

## Encadrés

Utilisez-les pour ce qu’il ne faut surtout pas manquer. Au-delà de deux par page, ils perdent leur effet.

```markdown
> [!TIP]
> Something that makes life easier.
```

> [!NOTE]
> Une information en plus, utile même en lecture rapide.

> [!TIP]
> Quelque chose qui facilite la vie.

> [!IMPORTANT]
> Nécessaire pour que les étapes fonctionnent.

> [!WARNING]
> Un piège courant, aux conséquences agaçantes.

> [!CAUTION]
> Peut détruire des données ou causer des dégâts.

## Citations et notes de bas de page

```markdown
> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.
```

> Les programmes doivent être écrits pour être lus par des êtres humains.

Une affirmation qui a besoin d’une source.[^sicp]

[^sicp]: Abelson et Sussman, *Structure and Interpretation of Computer Programs*.

## Masquer une solution

```markdown
<details>
<summary>Solution</summary>

Any Markdown works here.

</details>
```

<details>
<summary>Solution</summary>

Tout le Markdown fonctionne ici. Gardez les lignes vides autour.

</details>

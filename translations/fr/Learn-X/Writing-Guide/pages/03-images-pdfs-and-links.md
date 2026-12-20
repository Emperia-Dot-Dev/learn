---
translationOf: 3442cad6bf07
title: Images, PDF et liens
---

# Images, PDF et liens

## Images

Enregistrez l’image dans le dossier de votre ressource et créez un lien vers elle avec un chemin relatif au fichier que vous écrivez :

```markdown
![A pull request with a green "Checks passed" label](images/checks-passed.png)
```

Le texte entre crochets est lu à voix haute aux personnes qui ne peuvent pas voir l’image, et affiché si elle ne se charge pas. Décrivez ce qui compte dans l’image, pas le fait que c’est une image.

Le PNG convient le mieux aux captures d’écran, le JPEG ou le WebP aux photos, le SVG ou Mermaid aux diagrammes.

## PDF

Placez un PDF n’importe où dans le dossier de votre ressource. Il obtient une page avec une visionneuse et un bouton de téléchargement, et il apparaît dans la barre latérale. Le nom du fichier devient le titre : préférez donc `Exam-2024-Solutions.pdf` à `scan_003(1).pdf`.

Créez un lien vers lui comme vers n’importe quel autre fichier :

```markdown
Practise with the [exercise sheet](exercises.pdf).
```

> [!IMPORTANT]
> N’ajoutez que des PDF que vous avez écrits vous-même ou qui sont publiés sous une licence autorisant le partage. Pouvoir télécharger un document gratuitement ne donne pas le droit de le redistribuer. Indiquez la licence dans le frontmatter de votre fichier d’entrée.

## Autres fichiers

Le code source et les fichiers de données, comme `.py`, `.csv`, `.ipynb` ou `.yaml`, sont proposés en téléchargement. Les archives et les programmes ne sont pas acceptés, car personne ne peut les relire dans une pull request.

## Liens

Pour renvoyer vers d’autres pages de la bibliothèque, utilisez leur fichier, exactement comme sur GitHub :

```markdown
See the [Docker course](../../../IT/DevOps/Docker/course.md).
```

Voir le [cours Docker](../../../IT/DevOps/Docker/course.md).

Ces liens fonctionnent sur GitHub comme ici, et la vérification automatique vous prévient quand l’un d’eux est cassé. Écrivez un texte de lien qui se comprend tout seul : « le cours Docker », et non « cliquez ici ».

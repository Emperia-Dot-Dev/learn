---
translationOf: 465921b6066a
title: Quiz
---

# Quiz

Un quiz est un fichier Markdown avec des cases à cocher. Learn X en fait un quiz interactif, avec des corrections, un score et la possibilité de recommencer.

```markdown title="quizzes/quiz.md"
---
title: Docker basics
---

## Question 1

Which command lists running containers?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker pull`

Explanation: `docker ps` shows running containers only.
```

## Les règles

1. Chaque question commence par un titre (`##`).
2. Le texte entre le titre et les réponses est la question. Il peut contenir du code, des formules et des images.
3. Les réponses sont une liste de cases à cocher. Marquez les bonnes avec `[x]`.
4. Tout ce qui suit les réponses est l’explication. Elle est facultative, et c’est la partie la plus utile.

Si vous marquez plusieurs réponses comme correctes, les lecteurs sont invités à cocher toutes les bonnes réponses. Il leur faut alors exactement la bonne combinaison.

## Où le placer

| Fichier | Résultat |
| --- | --- |
| `quiz.md` à côté de `course.md` | Un quiz à la fin du cours |
| `quizzes/anything.md` | La même chose, pour plusieurs quiz |
| `modules/02-networking/quiz.md` | Un quiz entre les leçons |
| `quiz.md` seul dans son propre dossier | Un quiz indépendant |

Dans `modules/`, le nom du fichier doit être `quiz.md` ou se terminer par `-quiz.md`.

## Écrire de bonnes questions

- **Interrogez sur la compréhension, pas sur la formulation.** « Que se passe-t-il si… » vaut mieux que « Quelle est la définition de… ».
- **Rendez les mauvaises réponses plausibles.** Les meilleures sont des erreurs que l’on fait vraiment.
- **Expliquez pourquoi, y compris pourquoi la réponse tentante est fausse.** C’est là que l’on apprend.

Les lecteurs ne reçoivent jamais les réponses avant d’avoir validé les leurs. Elles sont bien sûr visibles dans la source sur GitHub : un quiz sert à s’entraîner, pas à faire passer un examen.

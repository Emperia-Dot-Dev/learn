---
title: Quizzes
---

# Quizzes

A quiz is a Markdown file with checkboxes. Learn X turns it into an interactive quiz with feedback, a score and a way to try again.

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

## The rules

1. Every question starts with a heading (`##`).
2. The text between the heading and the answers is the question. It can contain code, formulas and images.
3. Answers are a list of checkboxes. Mark the correct ones with `[x]`.
4. Everything after the answers is the explanation. It is optional, and the most useful part.

Mark more than one answer as correct and readers are told to select all that apply. They then need exactly the right combination.

## Where to put it

| File | Result |
| --- | --- |
| `quiz.md` next to `course.md` | A quiz at the end of the course |
| `quizzes/anything.md` | The same, for several quizzes |
| `modules/02-networking/quiz.md` | A quiz between the lessons |
| `quiz.md` alone in its own folder | A quiz that stands on its own |

In `modules/`, the file name must be `quiz.md` or end in `-quiz.md`.

## Writing good questions

- **Ask for understanding, not for wording.** "What happens if..." beats "What is the definition of...".
- **Make wrong answers plausible.** The best ones are mistakes people really make.
- **Explain why, including why the tempting answer is wrong.** That is where the learning happens.

Readers never receive the answers before they submit. They are visible in the source on GitHub, of course: this is for practice, not for exams.

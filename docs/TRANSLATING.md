# Translating

For maintainers. Contributors write in English only, see [COLLABORATION.md](../COLLABORATION.md).

Translations live in `translations/<language>/`, under the same path as the English file. They contain text only: level, licence, order and everything else come from the original. A page without a translation appears in English with a notice, so merging a contribution never waits for a translation.

## After merging a contribution

```bash
npm run translate -- --status      # what is missing or outdated
npm run translate                  # translate it, in all languages
npm run translate -- fr ar         # only these languages
npm run validate                   # check the result
```

`npm run translate` uses the Claude API and needs credentials on your computer: sign in with `ant auth login`, or set `ANTHROPIC_API_KEY`. Read the result before you commit it. Every translation remembers which version of the English file it was made from, so a later change marks it as outdated and the page says so.

### Without the API

Export the texts, translate them with a person or any other tool, and import them again:

```bash
npm run translate -- --export work fr
# translate the files in work/fr, keeping their names
npm run translate -- --import work fr
```

The import refuses a file whose structure differs from the original, and says what is wrong.

## Rules

These rules are also the instructions for automatic translation.

<!-- rules -->
- Translate for someone who wants to learn the subject. Write natural, plain sentences in the target language instead of following English word order. Keep the friendly, direct tone and address the reader informally or formally as the glossary says.
- Translate everything a reader sees: the values in the block between the --- lines, headings, text, lists, table cells, link texts, image descriptions, `<summary>` texts and the labels in mermaid diagrams.
- Keep the structure exactly: the same headings at the same levels, the same lists, tables, quotes and number of paragraphs, in the same order.
- Keep markers such as ⟦1⟧ on their own line, exactly once and in the same place. They stand for code and formulas.
- Copy without any change: field names before the colon, `inline code`, formulas between $ signs, link and image addresses, HTML tags, alert markers such as [!NOTE], and footnote names such as [^sicp].
- In quizzes, keep headings such as "## Question 1" and the word "Explanation:" in English, and keep [x] and [ ] as they are. The site replaces them.
- In mermaid diagrams, keep the syntax, identifiers and arrows. Translate only the visible labels, and avoid parentheses, quotes and semicolons inside them.
- Keep names of products, commands, languages and people. Use the established technical term of the target language; where professionals use the English word, use it too.
- Use the punctuation and quotation marks of the target language. Wrap a value between the --- lines in double quotes if it contains a colon followed by a space.
- Use the same translation for the same term everywhere, and follow the glossary.
<!-- /rules -->

## Add a language

1. Add it to `lib/i18n/languages.ts`.
2. Copy `lib/i18n/dictionaries/en.ts`, translate the texts and register the file in `lib/i18n/index.ts`. TypeScript reports missing keys.
   Do the same for Pip: copy `lib/pip/en.ts`, write keywords that people really type in that language, and register it in `lib/pip/index.ts`.
3. Write `translations/<language>/glossary.md` with the form of address and the most important terms.
4. Run `npm run translate -- <language>`.
5. Look at the header, a lesson, a quiz and the contribute page. Long words show up there first.

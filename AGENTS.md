# Learn X

Community learning platform. `content/` is the database: a folder with an entry file (`course.md`, `tutorial.md`...) becomes a page.

- Read `docs/ARCHITECTURE.md` before changing `lib/content` or `lib/markdown`.
- Adding content must never require a change to the code. Do not list courses or categories in TypeScript.
- Contributed Markdown is untrusted. Keep the sanitiser before every step that adds markup in `lib/markdown/to-hast.ts`, and do not introduce MDX.
- Contributions are written in English. Never edit `content/` to translate it; translations live in `translations/<language>/` (`docs/TRANSLATING.md`).
- Interface texts belong in `lib/i18n/dictionaries`, and what Pip says in `lib/pip`, in every language. Use logical classes (`ms-`, `pe-`, `start-`, `text-start`): Arabic is written from right to left.
- Messages for contributors say what is wrong and how to fix it, in plain language.
- Run `npm run check` before you finish, and `npm run build` after changes to routes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Security

Please report vulnerabilities in private: use **Security → Report a vulnerability** in this repository, or write to contact@emperia.dev. Do not open a public issue. Describe the problem and how to reproduce it, and we will answer as soon as we can.

## What the site guarantees

- The site is static. There is no database, no login and no server that accepts input.
- Contributed Markdown never runs as code. MDX is not supported, HTML passes an allow-list, and frontmatter is parsed as YAML only. See `lib/markdown/to-hast.ts` and `lib/content/frontmatter.ts`.
- Links and files cannot point outside `content/`, and symbolic links are refused.
- Files are limited to PDFs, images, and source or data files. They are served with a policy that stops them from running scripts.
- Checks on pull requests run without secrets and with read-only access.

Ways around any of these are exactly what we would like to hear about.

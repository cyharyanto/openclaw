# Docs Agent MDX catalog coverage

## Problem

The Docs Agent prompt requires `pnpm docs:list` before selecting relevant docs, but the catalog helper only lists `.md` files. Existing MDX install pages are in the docs surface and docs checks, yet they are absent from the routing catalog.

Linked Introspection issue: /issues/37

## Recommended change

Include `.mdx` files in the docs catalog alongside Markdown files, using the same summary and `read_when` metadata extraction when frontmatter is present.

## Acceptance checks

- `docs/install/northflank.mdx`, `docs/install/railway.mdx`, and `docs/install/render.mdx` appear in the catalog output.
- Markdown catalog output remains unchanged apart from ordering required by the added MDX files.
- Files under excluded directories remain excluded.
- The helper still exits clearly when docs are missing or frontmatter is malformed.

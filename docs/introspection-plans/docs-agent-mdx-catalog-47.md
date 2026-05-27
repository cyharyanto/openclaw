# Docs Agent MDX catalog plan

Linked Introspection issue: /issues/47

## Current failure mode

The required docs:list command only walks .md files, while the docs tree contains maintained .mdx install pages. Codex can therefore miss existing install docs while deciding what to update for a main-branch change.

## Recommended plan

1. Include maintained .mdx files in the catalog walk or add a separate MDX inventory consumed by the prompt.
2. Reuse the existing summary and read_when extraction where frontmatter is compatible.
3. For MDX files without compatible metadata, print the path with a clear reason instead of omitting it.
4. Add a script-level check covering the current install MDX pages.

## Acceptance checks

- docs/install/northflank.mdx, railway.mdx, and render.mdx appear in docs:list output or the replacement inventory.
- Existing .md output remains unchanged except for ordering needed to include MDX.
- Malformed MDX frontmatter does not crash the listing command.


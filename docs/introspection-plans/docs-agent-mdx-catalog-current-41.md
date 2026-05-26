# Plan Docs Agent MDX catalog coverage

## Summary

**Context:** The Docs Agent prompt requires `pnpm docs:list` as the first routing step before deciding what existing docs to read.

**Problem:** The catalog helper only lists `.md` files, while maintained install docs live in `.mdx` files and are part of docs validation.

**Impact:** Codex can miss stale MDX install docs because the required catalog does not show they exist.

**Recommendation:** Include maintained MDX pages in the docs listing with the same summary/read_when extraction where possible.

## Evidence

- Source: `.github/workflows/docs-agent.yml`, `.github/codex/prompts/docs-agent.md`, or `scripts/docs-list.js` as described in the linked issue.
- Linked Introspection issue: /issues/41

## What I Found

This is a review-plan PR. It captures the current gap and the recommended implementation path so the fix can be made without re-running the full review.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Allow `.md` and `.mdx` in the existing walker. | Small, easy to reason about. | Requires metadata extraction to handle MDX safely. |
| B | Add an explicit MDX install-doc section. | Clear scope for current MDX pages. | Can drift if more MDX pages are added elsewhere. |

## Recommended Plan

1. Update the walker to include maintained `.mdx` docs.
2. Confirm frontmatter summary/read_when extraction works for the current MDX install pages.
3. Run the docs-list helper and docs checks to verify the catalog and validation agree.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Implementation addresses the issue recommendation.
- [ ] Verification is documented before this leaves draft.

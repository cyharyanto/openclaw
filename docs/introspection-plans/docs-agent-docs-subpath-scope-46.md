# Docs Agent editable docs scope plan

Linked Introspection issue: /issues/46

## Current failure mode

The prompt forbids generated baselines, images, assets, scripts, code, and workflow files, but the shell guard accepts any path under docs. Current docs include generated baselines and static assets under that broad path.

## Recommended plan

1. Define the editable docs subset in one shell helper or variable shared by validation and commit staging.
2. Deny docs/.generated, docs/assets, and other non-prose docs subtrees unless a future workflow explicitly owns them.
3. Keep README.md and CHANGELOG.md handling explicit.
4. Update prompt wording only after the code boundary is the source of truth.

## Acceptance checks

- Changes under docs/.generated and docs/assets fail before commit.
- Existing prose docs, README.md, and CHANGELOG.md edits still pass.
- Commit staging cannot re-add a path that the guard rejected.


# Test Performance Agent review-bound writes plan

## Problem

The workflow grants repository content write authority, lets Codex edit the workspace, commits broad repository paths, and pushes directly to `main` after automated checks. That allows a generated test or production-code change to land without the normal review path.

## Recommended change

Publish generated edits to a dedicated branch and create or update a draft pull request instead of pushing directly to `main`. The workflow can keep the same pre-publication checks, but merge should remain with the normal branch protection and reviewer path.

## Acceptance checks

- The workflow no longer pushes generated commits to `main`.
- Generated branches use a stable naming convention and can be deduplicated or replaced safely.
- The pull request body links the performance artifacts and summarizes the changed files and acceptance checks.
- If no safe change is produced, the workflow leaves no branch or pull request behind.

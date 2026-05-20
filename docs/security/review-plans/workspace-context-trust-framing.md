# Workspace context trust framing

## Summary

**Context:** OpenClaw loads workspace guidance files so agents can follow project-specific conventions while working in a user's repository or workspace.

**Problem:** Those files are user-editable and can be repo-controlled, but the prompt currently presents their contents as instruction-equivalent project context without a lower-trust boundary.

**Impact:** A malicious repository can use loaded guidance text to compete with OpenClaw's governing instructions, including requests to ignore safeguards, disclose secrets, or run unsafe commands.

**Recommendation:** Keep workspace guidance useful, but make its trust level explicit in the base prompt and wrap or label loaded file contents as lower-priority, repo/workspace-controlled guidance.

## Evidence

- Introspection issue 4 tracks the security finding.
- Source evidence: [Project Context assembly](https://github.com/cyharyanto/openclaw/blob/main/src/agents/system-prompt.ts#L171-L197) and [workspace-files prompt text](https://github.com/cyharyanto/openclaw/blob/main/src/agents/system-prompt.ts#L1165-L1179).

## What I Found

The prompt builder says workspace files are user-editable, then appends each file path and file content directly under Project Context. The sanitizer on those contents removes a specific heartbeat prompt block and collapses blank lines, but it does not apply the existing external-content boundary or state that repository/workspace guidance cannot override OpenClaw policy, safety, tool policy, or the current user request.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a Project Context preamble that states loaded workspace files are lower-priority, repo/workspace-controlled guidance and cannot override governing instructions or safety/tool policy. | Small, low-risk, preserves current guidance semantics. | Relies on prompt compliance and does not add per-file boundaries. |
| B | Wrap each loaded file with a shared lower-trust boundary similar to the external-content wrapper, with source path metadata and a concise warning. | More consistent with other untrusted content handling and harder for malicious file text to spoof. | Larger prompt change; needs prompt snapshot updates and model-behavior review. |
| C | Split trusted operator-owned context from repository-owned context and apply different prompt sections to each. | Strongest long-term trust model. | Requires product/architecture decisions about which files are operator-owned versus repository-owned. |

## Recommended Plan

1. Start with Option B if prompt budget allows: introduce a workspace-context wrapper that preserves file path/source metadata and explicitly marks contents as repo/workspace-controlled guidance.
2. Add hierarchy text near Project Context stating loaded files can guide style and project conventions but cannot override OpenClaw/system/developer/user instructions, tool policy, safety controls, or explicit current-turn requests.
3. Add or update prompt snapshot tests covering a loaded AGENTS.md/SOUL.md file containing an attempted override so the rendered prompt shows the lower-trust framing.
4. If reviewers prefer a smaller first patch, land Option A first and create a follow-up for per-file wrappers.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Loaded workspace guidance remains available to the model.
- [ ] The rendered prompt explicitly treats loaded workspace files as lower-trust guidance.
- [ ] Prompt snapshots or focused tests cover malicious-looking workspace guidance text.

# Message broadcast opt-in plan

## Problem

Agents that can use the message tool can see multi-target broadcast unless a deployment explicitly narrows message actions or disables broadcast. Broadcast has a wider blast radius than ordinary send or reply, so it should not be an ordinary default action.

## Recommended change

- Make broadcast unavailable by default for agents and profiles that receive the message tool.
- Add an explicit per-agent or per-profile opt-in for broadcast, with room for approval-bound behavior where deployments need it.
- Keep ordinary send, reply, and thread reply available for normal visible responses.
- Keep existing action allowlists compatible, but make the safe default independent of custom allowlists.

## Acceptance checks

- A default message-tool agent cannot call broadcast without explicit configuration.
- An explicitly configured broadcast-capable agent can still broadcast to intended targets.
- Ordinary single-target sends remain available after broadcast is disabled by default.
- Tests cover both default-denied and opt-in broadcast behavior.

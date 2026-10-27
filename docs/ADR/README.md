# Architecture decision records

One file per decision, numbered, never renumbered again. A changed decision gets a new ADR that supersedes the
old one; the old one stays with its status updated. Any new dependency is recorded here before it is added.

| #                                       | Title                                          | Status   |
| --------------------------------------- | ---------------------------------------------- | -------- |
| [001](001-stack.md)                     | Stack and pinned versions for this repo        | Accepted |
| [002](002-two-repo-openapi-contract.md) | Two repositories linked by an OpenAPI contract | Accepted |
| [003](003-self-hosted-media-loader.md)  | next/image loader for self-hosted media        | Accepted |

## Template

```markdown
# NNN. Title

- Status: Proposed | Accepted | Superseded by NNN
- Date: YYYY-MM-DD

## Context

What forces the decision: requirements, constraints, what was tried.

## Decision

What we do, stated so it can be checked in code review.

## Consequences

What becomes easier, what becomes harder, what we must watch.
```

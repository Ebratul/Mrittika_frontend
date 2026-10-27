# Contributing

The same rules apply in the backend and frontend repos.

## Branches

- `main` is meant to be protected with CI required and one approving review. The repository owner sets that up
  in GitHub's branch settings; until then the rule is followed by hand. Never push to `main` directly, never
  force-push it.
- One branch per phase or fix: `<type>/phase-NN-<slug>` (e.g. `feat/phase-04-auth`), `fix/<slug>` or
  `chore/<slug>`.
- PRs are squash-merged; the squash title is a Conventional Commit.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), checked by commitlint in the
`commit-msg` hook:

```
<type>(<scope>): <summary in imperative, lower case, no period>
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `build`, `perf`, `style`, `revert`. Scope is the
module or area (`orders`, `catalog`, `cash-book`, `i18n`, `repo`). A breaking API change adds `!` and a
`BREAKING CHANGE:` footer.

The `pre-commit` hook runs the formatter (and the linter on TypeScript files) on staged files. Do not bypass
hooks with `--no-verify`.

## Pull requests

Fill in `.github/PULL_REQUEST_TEMPLATE.md`. Before opening:

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass locally (whichever exist yet)
- [ ] New behaviour has tests; business rules match `docs/business-rules.md`
- [ ] Every user-facing string is in both `bn` and `en` (frontend); every endpoint is in Swagger (backend)
- [ ] New dependencies are recorded in `docs/ADR/`
- [ ] `docs/PROGRESS.md` and `CHANGELOG.md` are updated
- [ ] Contract changes: `docs/api/openapi.json` regenerated, and the paired PR in the other repo linked

## Working on a phase

1. Read the phase's requirements in `docs/SRS.md` and the rules in `docs/business-rules.md`.
2. Branch from an up-to-date `main`.
3. Implement with tests; keep `docs/` in step with the code.
4. Run every check above, then ask for a review. Fix blocking and major findings before merging.
5. After merging, update the phase row in `docs/PROGRESS.md`.

Changes to the API contract ship as two PRs: backend first (with the regenerated `openapi.json`), then the
frontend PR that runs `pnpm api:sync`.

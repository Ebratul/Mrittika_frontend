## Phase

Phase NN: <name>, or "none" for a fix or chore.

## Summary

What changed and why, in a few lines. Link the paired PR in the other repo if the API contract changed.

## Screenshots

UI changes only: 375 px and 1440 px, `bn` and `en`.

## Tests

Commands run and results. New or changed tests.

## Checklist

- [ ] lint, typecheck, test, build pass locally (or are not defined yet)
- [ ] Behaviour matches `docs/business-rules.md`; no invented prices or menu items
- [ ] Tests cover the new behaviour
- [ ] i18n keys in bn and en (frontend) / Swagger updated and `docs/api/openapi.json` regenerated (backend)
- [ ] New dependencies recorded in `docs/ADR/`
- [ ] `docs/PROGRESS.md` and `CHANGELOG.md` updated
- [ ] Reviewed; no open blocking or major findings

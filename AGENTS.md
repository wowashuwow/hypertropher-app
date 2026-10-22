# Hypertropher — Codex entry point

Read and follow the existing development workflow in
`.claude/rules/workflow.md`. Reuse that workflow rather than maintaining another
copy here; its project guidance also applies to Codex. Tool-specific configuration
and commands still need verification in the current environment.

- Consult `Docs/project_structure.md` before adding files or dependencies. Verify
  actual files when its inventory is stale; update the existing document instead
  of creating another inventory.
- Before technical recommendations as well as fixes, check relevant entries in
  `Docs/Bug_tracking.md`, `Docs/Implementation.md`, and the affected code. Establish
  the original rationale and demonstrated issue before advising a change.
- Preserve the approved visual direction in `Docs/UI_UX_doc.md` and the landing
  documentation. External skills' aesthetic preferences do not authorize redesigns.
- Keep useful imported skills and workflows. Adapt or isolate only specific
  conflicting, obsolete, or unavailable-tool instructions; do not disable carryover
  wholesale. Verify this agent's connections using Codex configuration and actual
  calls, independently of other agents' configuration and app documentation.
- Before dependency changes, inspect the lockfile, installed peer requirements,
  and recorded rationale (including SECURITY-001). Keep compatibility migrations
  separate from features; avoid blanket upgrades and forced dependency fixes.
- Verify database target and permissions; use local/staging for writes and tests,
  with reproducible migrations. Report executed checks separately from historical
  claims and user acceptance. Do not commit without user authorization.

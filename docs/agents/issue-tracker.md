# Issue tracker: Beads

Issues and specs for this repo live in Beads. Use the `bd` CLI for all operations.
Do not create markdown TODO files as the source of truth. Do not use `bd edit`
(it opens an interactive editor); use `bd update` flags instead. Prefer `--json`
when parsing `bd` output.

Beads **types** (`bug`, `feature`, `task`, `epic`, …) describe what the work is.
Triage **labels** describe where it sits in the queue. Keep them separate.

## Conventions

- **Create an issue**: `bd create "Title" --description="..." --type=task --priority=2`.
  Use `--body-file` or `--stdin` for multi-line bodies. Map triage category
  `bug` → `--type=bug` and `enhancement` → `--type=feature`.
- **Read an issue**: `bd show <id> --json --include-comments`.
- **List issues**: `bd list --status=open --json` with `--label`, `--label-any`,
  `--no-labels`, `--type`, `--parent` as needed.
- **Comment on an issue**: `bd comment <id> "..."`.
- **Apply / remove labels**: `bd update <id> --add-label "..."` /
  `--remove-label "..."`.
- **Claim**: `bd update <id> --claim` (assignee + `in_progress`).
- **Close**: `bd close <id> --reason="..."`.

IDs look like `lira-…` (or whatever prefix this workspace uses). Infer the
workspace by running `bd` from the repo root.

Beads lifecycle status (`open`, `in_progress`, `blocked`, `closed`) is not a
triage role. Triage state lives on labels; do not encode `needs-triage` etc.
as a Beads status.

This repo does not treat pull requests as a triage surface.

## When a skill says "publish to the issue tracker"

Create a Beads issue (`bd create`). Apply the relevant triage label.

## When a skill says "fetch the relevant ticket"

Run `bd show <id> --json --include-comments`. The user will normally pass the
Beads id.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a Beads epic labelled `wayfinder:map`, holding the Notes /
  Decisions-so-far / Fog body.
  `bd create "…" --type=epic --labels=wayfinder:map --description="…"`.
- **Child ticket**: `bd create "…" --parent <map-id> --labels=wayfinder:<type>`
  where `<type>` is `research` / `prototype` / `grilling` / `task`. Once
  claimed, the ticket is assigned via `bd update <id> --claim`.
- **Blocking**: Beads native dependencies.
  `bd dep <blocker-id> --blocks <child-id>`.
  A ticket is unblocked when every blocker is closed (`bd ready` / `bd list --ready`).
- **Frontier**: `bd children <map-id> --json`, keep open children with no
  assignee and no open blocker; first in parent/child order wins.
- **Claim**: `bd update <id> --claim` — the session's first write.
- **Resolve**: `bd comment <id> "<answer>"`, then `bd close <id> --reason="…"`,
  then append a context pointer (gist + id) to the map's Decisions-so-far
  (`bd update <map-id> --append-notes "…"`).

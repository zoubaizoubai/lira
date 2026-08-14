# Linear shell — design

**Date:** 2026-08-13  
**Status:** Draft for user review  
**Stack:** SvelteKit BFF, Linear GraphQL as the only work store

A traditional project-management shell. Humans never use linear.app for daily work. Linear stores projects, issues, comments, and documents. A later custom agent uses the same labels and relations; it is out of scope here.

## Decisions

| Decision | Choice |
| --- | --- |
| Human entry | This app only |
| Identity | Per-user Linear OAuth (`actor=user`) |
| Types | Three exclusive pools: 需求 / 任务 / 缺陷 |
| Type encoding | Workspace label group `Type` |
| Workflow | One Linear Team; boards hide columns per pool |
| 需求 ↔ 任务 | `related` / `blocking`, not parent/sub-issue |
| Documents | Project-scoped only |
| Data | Live GraphQL through the SvelteKit server; no local issue table |
| Not in v1 | Sub-issues, estimates/hours, webhooks, Agent, cycles, due dates, Triage |

Free-plan limits still apply: 250 issues, 2 teams. This app uses one team.

## 1. Information architecture

One Linear Team, many Linear Projects.

| User-facing | Linear |
| --- | --- |
| 项目 | Project |
| 需求 / 任务 / 缺陷 | Issue + exactly one of `Type/需求`, `Type/任务`, `Type/缺陷` |
| Board columns | Team workflow states, filtered by pool |
| 关联 | `related`, `blocking` |
| 项目文档 | Document with `projectId` |
| 评论 / 指派 | Comment / `assigneeId` |

Routes:

- `/login` — start Linear OAuth
- `/` — project list
- `/projects/new` — create project
- `/projects/[id]` — project home: counts for the three pools + documents entry
- `/projects/[id]/requirements` | `tasks` | `bugs` — pool list or board
- `/projects/[id]/issues/[issueId]` — description, status, assignee, comments, relations
- `/projects/[id]/docs` — project documents
- `/projects/[id]/docs/[docId]` — read/write document

No global inbox. No typeless issue. Create forms are the same (title, description, assignee, priority) and always set `projectId` plus the pool’s Type label.

## 2. Auth and request path

Register a Linear OAuth application. Redirect URI: `/auth/linear/callback`. Scopes: `read`, `write`. Do not request `admin`. A future agent is a separate `actor=app` application.

1. `/login` redirects to `https://linear.app/oauth/authorize` with `state` and PKCE.
2. The SvelteKit server exchanges the code using `client_secret`. The browser never sees the secret.
3. Access token lifetime is about 24 hours. Refresh tokens live in an encrypted cookie or server session, not `localStorage`.
4. The browser calls same-origin `/api/*` only. The server calls `https://api.linear.app/graphql` with `Authorization: Bearer <access>`.
5. On 401, refresh once and retry. If refresh fails, clear the session and send the user to `/login`.

Environment (server only): `LINEAR_CLIENT_ID`, `LINEAR_CLIENT_SECRET`, `LINEAR_REDIRECT_URI`, optional `LINEAR_TEAM_ID`.

Personal API keys are for manual schema exploration, not for this app.

Each page loads current Linear data. Writes go through server mutations, then the page reloads the affected query. v1 does not use webhooks or polling.

The signed-in user is `viewer { id, name, email, avatarUrl }`. Assignee options are members of the configured Team.

## 3. Linear mapping

**Team.** Use `LINEAR_TEAM_ID` if set; otherwise the first team `viewer` can access. The app does not create teams.

**Labels.** Workspace group `Type` with exclusive labels `需求`, `任务`, `缺陷`. On the first authenticated request that needs them, create any missing group or label. Every list/board query filters by `project` and the pool label. Changing type removes the old Type label and adds the new one.

**Board columns** (by workflow *category*, not by name):

| Pool | Visible categories | Hidden on the board |
| --- | --- | --- |
| 需求 | Unstarted, Started, Completed | Backlog, Triage, Canceled, Duplicate |
| 任务 | Backlog, Unstarted, Started, Completed | Triage, Canceled, Duplicate |
| 缺陷 | Unstarted, Started, Completed, Canceled | Backlog, Triage, Duplicate |

The issue detail can still set a hidden state (for example cancel a 需求). Column titles are the team’s existing state names. New issues default to the leftmost visible column for that pool. The app does not edit team workflow settings.

**Relations.** `related` and `blocking` only. On a 需求, “相关任务” lists related issues whose Type is `任务`. On a 任务, “来自需求” lists Type `需求`. Bugs use the same control and may link to a 需求 or a 任务. No parent/child. No auto-close.

**v1 fields.** Title, markdown description, state, assignee, priority (Linear 0–4 shown as 无/低/中/高/紧急), Type, project, relations. Project documents: title + body, `projectId` only.

**Pool filters.** Assignee, state, priority, title keyword. Type comes from the route.

## 4. Modules

| Module | Responsibility |
| --- | --- |
| `auth` | OAuth, PKCE, session, refresh, `/login` |
| `linear` | The only GraphQL client; label bootstrap |
| `catalog` | Type labels, visible columns, default state per pool |
| `projects` | List, create, home |
| `issues` | Pool list/board, create, detail, status/assignee/type edits |
| `relations` | related/blocking and Type-filtered views |
| `comments` | Thread on issue detail |
| `docs` | Project document list and editor |
| `ui` | Shell, board, markdown, empty states |

Pages compose modules. `linear` does not know the words 需求/任务/缺陷. `catalog` maps `/requirements` to a label and a column set.

## 5. Errors

| Case | Behavior |
| --- | --- |
| No session | Redirect to `/login` |
| 401 and refresh fails | Clear session, `/login` |
| 429 | Tell the user to retry later; do not stampede |
| Missing title / archived project | Inline form error |
| Issue deleted | Detail 404 |
| Type labels deleted by hand | Bootstrap again before the next write |
| Concurrent edits | Last write wins; re-read after success |

Do not silently retry mutations. OAuth failures must distinguish user cancel from Linear 5xx.

## 6. Tests (v1)

- `catalog`: visible columns, default state, exclusive Type
- create 任务 always sends `Type/任务` and `projectId`
- changing type leaves exactly one Type label
- 需求 “相关任务” does not include 缺陷
- unauthenticated `/api` returns 401 and never returns `LINEAR_CLIENT_SECRET`

No tests against the live Linear API. Board drag and the markdown editor are manual.

## 7. Out of scope

Sub-issues, estimates or hours, webhooks, local issue database, dual-writing with linear.app, the custom agent, Triage, cycles, due dates.

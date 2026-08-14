# Linear API capabilities (research note)

**Question:** What can a team customize or build by using Linear’s official APIs?

**Audience:** A small engineering team that already uses Beads (`bd`) and is evaluating Linear vs Beads as an issue tracker, including custom agent workflows.

**Sources:** Official Linear developer docs, product docs, pricing, published GraphQL SDL, and official GitHub repos only. Accessed 2026-08-13.

**Schema snapshot:** [Linear GraphQL SDL](https://raw.githubusercontent.com/linear/linear/refs/heads/master/packages/sdk/src/schema.graphql) (also browsable in [Apollo Studio — Linear-API](https://studio.apollographql.com/public/Linear-API/variant/current/home)). Webhook payload types: [Apollo Studio — Linear-Webhooks](https://studio.apollographql.com/public/Linear-Webhooks/variant/current/schema/reference/objects).

**Status flags used below**

| Flag | Meaning |
| --- | --- |
| **Product** | Built into Linear’s UI / settings. Not something you implement via API. |
| **API** | Queryable or mutable through `https://api.linear.app/graphql`. |
| **Preview** | Officially labeled Developer Preview / technology preview. Expect change. |
| **Plan-gated** | Exists in product and/or API, but Linear’s pricing/docs restrict it by plan. |

Linear’s public API is the same GraphQL API Linear uses internally: “Linear's public API is built using GraphQL. It's the same API we use internally for developing our applications.” ([Getting started](https://linear.app/developers/graphql)) Product docs add: “In addition to querying, Linear has full support for mutating all entities. Any mutations you make via the API are observed in real-time by all clients.” ([API and Webhooks](https://linear.app/docs/api-and-webhooks))

There is **no official REST API**. Linear says GraphQL is “not optimized for bulk data transfers, and Linear does not currently offer a REST API.” ([Customer Requests FAQ](https://linear.app/docs/customer-requests))

---

## 1. Auth surfaces

### 1.1 Personal API keys — **API + Product**

- Create/manage at [Security & access](https://linear.app/settings/account/security). “For personal scripts API keys are the easiest way to access the API.” ([Getting started](https://linear.app/developers/graphql#authentication))
- Header: `Authorization: <API_KEY>` (no `Bearer` prefix). ([Getting started](https://linear.app/developers/graphql#authentication))
- Product docs: “For each key you create, you can choose to give it full access to the data your user can access, or restrict it to certain permissions (*Read, Write, Admin, Create issues, Create comments*). You can also limit an API key’s access to specific teams.” ([API and Webhooks](https://linear.app/docs/api-and-webhooks#api-keys))
- Workspace admins can disable member-created keys: “Admins can choose whether or not Members can create their own API keys from *Settings > Administration > API > Member API keys.* This setting will not apply to Admins who can always create API keys.” ([API and Webhooks](https://linear.app/docs/api-and-webhooks#api-keys))
- All requests with keys owned by the same user share one rate-limit quota. ([Rate limiting](https://linear.app/developers/rate-limiting))

Use this for internal scripts, one-off importers, and local agent tools that act *as a human*.

### 1.2 OAuth 2.0 apps — **API**

Recommended “if you’re building applications to integrate with Linear.” ([OAuth 2.0 authentication](https://linear.app/developers/oauth-2-0-authentication))

| Piece | Fact | Source |
| --- | --- | --- |
| Authorize | `GET https://linear.app/oauth/authorize` | [OAuth](https://linear.app/developers/oauth-2-0-authentication) |
| Token | `POST https://api.linear.app/oauth/token` (`application/x-www-form-urlencoded`) | same |
| Revoke | `POST https://api.linear.app/oauth/revoke` | same |
| Access token lifetime | 24h (`expires_in: 86399`); refresh token required | same |
| Refresh grace | 30 minutes to replay a refresh if the new token was lost | same |
| PKCE | Supported (`code_challenge`, `S256` or `plain`) | same |
| Refresh-token migration | “All OAuth2 applications were migrated to the new refresh token system on April 1, 2026.” | same |

**User scopes** (comma-separated `scope` param):

| Scope | What it allows |
| --- | --- |
| `read` | Default. Always present. Read the user’s account. |
| `write` | Write the user’s account. “If your application only needs to create comments, use a more targeted scope.” |
| `issues:create` | Create issues and their attachments |
| `comments:create` | Create issue comments |
| `timeSchedule:write` | Create/modify time schedules |
| `admin` | “Full access to admin level endpoints. You should never ask for this permission unless it’s absolutely needed.” |

Source: [OAuth 2.0 authentication](https://linear.app/developers/oauth-2-0-authentication)

Header after exchange: `Authorization: Bearer <ACCESS_TOKEN>`. ([Getting started](https://linear.app/developers/graphql#authentication))

### 1.3 Actor / app users (service accounts) — **API**

`actor` on the authorize URL:

- `user` (default): “Resources are created as the user who authorized the application.”
- `app`: “Resources are created as the application. This option should be used for agents and service accounts.”

Source: [OAuth 2.0 authentication](https://linear.app/developers/oauth-2-0-authentication)

`actor=app` “supersedes any references to `actor=application` and can be used for all agent, app, and service account use-cases.” Installing with workspace scope **requires admin**. Apps using `actor=app` **cannot also request `admin`**. ([Agents](https://linear.app/developers/agents#actor-and-scopes))

In this mode, “all mutations such as creating issues, comments, and status changes will be performed by the app.” Optional `createAsUser` + `displayIconUrl` on `issueCreate` / `commentCreate` render as *User (via Application)*. ([OAuth actor authorization](https://linear.app/developers/oauth-actor-authorization))

Each install has a unique app-user id per workspace; query `viewer { id }` and store it. Admins can change team access at any time; subscribe to **Permission changes** to hear about it. ([Agents](https://linear.app/developers/agents))

### 1.4 Client-credentials tokens — **API**

For server-to-server apps that cannot do a user OAuth + refresh flow. Must be toggled on when creating/editing the OAuth app.

- Grant: `grant_type=client_credentials`
- Result: an `app` actor token with access to all public teams, **valid 30 days**, no refresh token (fetch a new one on 401)
- Up to **1000** active client-credentials tokens in parallel, **same scopes**; requesting different scopes revokes existing app tokens
- Rotating the client secret invalidates these tokens

Source: [OAuth 2.0 authentication — Client credentials tokens](https://linear.app/developers/oauth-2-0-authentication#client-credentials-tokens)

### 1.5 Agents API — **API, Preview**

Official Agents platform exists and is **Developer Preview**:

> “Linear for Agents APIs are currently in active development and available as a Developer Preview. Functionality and Agent APIs may change before general availability.”

([Agents](https://linear.app/developers/agents))

Agents are OAuth apps installed with `actor=app`, plus extra scopes:

| Scope | Effect |
| --- | --- |
| `app:assignable` | “Allow the app to be assigned as a delegate on issues and made a member of projects” |
| `app:mentionable` | “Allow the app to be mentioned in issues, documents, and other editor surfaces” |
| `customer:read` / `customer:write` | Customer entities |
| `initiative:read` / `initiative:write` | Initiative entities |

“Assigning an issue to your app now sets it as the `delegate`, not the `assignee`—so humans maintain ownership while agents act on their behalf.” ([Agents](https://linear.app/developers/agents#mention--assign-scopes))

Product-side: “Agents are not counted as billable seats in Linear.” ([AI Agents](https://linear.app/docs/agents-in-linear)) Same statement on the developer page: “agents installed in your workspace do not count as billable users.” ([Agents](https://linear.app/developers/agents))

**Hard product limits on agents:** “Agents cannot sign in to the app, access admin functionality or manage users.” ([AI Agents FAQ](https://linear.app/docs/agents-in-linear))

Reference implementation: [linear/weather-bot](https://github.com/linear/weather-bot). Additional official agent sample: [linear/claude-managed-agents-demo](https://github.com/linear/claude-managed-agents-demo).

There is **no separately named “Agent Inbox API.”** Agent-facing inbox is the existing Inbox plus **Inbox Notifications** webhooks (`AppUserNotification`) for the app user. See §4.

---

## 2. Core GraphQL mutations and queries

Endpoint: `https://api.linear.app/graphql` (introspection enabled). ([Getting started](https://linear.app/developers/graphql))

Official TypeScript SDK: `@linear/sdk`, generated from the published SDL. ([SDK](https://linear.app/developers/sdk), source [github.com/linear/linear](https://github.com/linear/linear))

Lists are Relay-style paginated (`first`/`after`, default 50, `orderBy: createdAt | updatedAt`). ([Pagination](https://linear.app/developers/pagination)) Filters are first-class on most connections (`eq`, `in`, `contains`, relation filters, `or`, ISO-8601 relative dates like `P2W`). ([Filtering](https://linear.app/developers/filtering))

Mutation names below are from the official SDL (`type Mutation`) unless a developer guide is cited. `[Internal]` schema fields exist but are not a public contract.

### 2.1 Issues — **API**

Documented in the getting-started guide and fully present in schema.

| Operation | Mutation / query | Notes |
| --- | --- | --- |
| Create | `issueCreate` | Requires `teamId`. Default state: first Backlog state, or Triage if the team has Triage on. ([Getting started](https://linear.app/developers/graphql)) |
| Update | `issueUpdate` | Accepts UUID or short id (`BLA-123`). First 3 minutes of property edits are treated as part of creation (no activity-log noise). |
| Batch create / update | `issueBatchCreate`, `issueBatchUpdate` | Batch update: “Can't be more than 50 at a time.” (SDL) |
| Archive / trash / unarchive / delete | `issueArchive`, `issueUnarchive`, `issueDelete` | `permanentlyDelete` on delete is admin-only. |
| Labels on issue | `issueAddLabel`, `issueRemoveLabel` | Also `labelIds` on create/update. |
| Subscribe | `issueSubscribe`, `issueUnsubscribe` | |
| Reminder | `issueReminder` | |
| Share (Enterprise product) | `issueShare`, `issueUnshare` | Schema: share with a user who otherwise cannot access the issue. Product: private-issue sharing is Enterprise. ([Assign and delegate](https://linear.app/docs/assigning-issues)) |
| Import jobs | `issueImportCreateAsana`, `issueImportCreateCSVJira`, `issueImportCreateClubhouse`, … | Official importer also ships as CLI. ([linear/linear packages/import](https://github.com/linear/linear/tree/master/packages/import)) |

`IssueCreateInput` public fields include: `title`, `description` (markdown), `teamId`, `assigneeId`, **`delegateId`** (agent), `stateId`, `priority` (0–4), **`estimate` (Int)**, `dueDate`, `cycleId`, `projectId`, `projectMilestoneId`, **`parentId`** (UUID or `LIN-123`), `labelIds`, `subscriberIds`, `templateId`, `useDefaultTemplate`, `releaseIds`, `createAsUser`, `displayIconUrl`, `slaType`. (SDL `IssueCreateInput`)

Create-via-URL is a **product** surface (`https://linear.new?...`), not GraphQL, but useful for bots that only need a prefilled composer: `title`, `description`, `status`, `team`, `priority`, `assignee`, `estimate`, `cycle`, `label`, `project`, `milestone`, `links`, `template`. ([Create issues](https://linear.app/docs/creating-issues))

### 2.2 Comments — **API**

| Mutation | Purpose |
| --- | --- |
| `commentCreate` | New comment (markdown). Mentions = paste a Linear URL. ([Getting started](https://linear.app/developers/graphql#adding-mentions-in-markdown)) |
| `commentUpdate` | Edit |
| `commentDelete` | Delete |
| `commentResolve` / `commentUnresolve` | Resolve a thread |
| `reactionCreate` / `reactionDelete` | Emoji reactions |

Collapsible markdown sections: `+++ Title` … `+++`. ([Getting started](https://linear.app/developers/graphql#adding-collapsible-sections-in-markdown))

### 2.3 Labels — **API** (identifier, not display name)

| Mutation | Purpose |
| --- | --- |
| `issueLabelCreate` / `issueLabelUpdate` / `issueLabelDelete` | CRUD |
| `issueLabelRetire` / `issueLabelRestore` | Soft-retire |
| `projectLabelCreate` / `initiativeLabelCreate` (and update/delete/retire) | Project / initiative labels |

Product caveat: inherited/same-named team labels collapse in the UI, but “It does not extend to the API (you’ll have to use the unique identifier for each team’s label).” ([Issue labels](https://linear.app/docs/labels))

### 2.4 Projects, milestones, project updates — **API**

| Mutation | Purpose |
| --- | --- |
| `projectCreate` / `projectUpdate` / `projectDelete` / `projectUnarchive` | Project CRUD |
| `projectAddLabel` / `projectRemoveLabel` | Labels |
| `projectMilestoneCreate` / `Update` / `Delete` | Milestones |
| `projectUpdateCreate` / `projectUpdateUpdate` / `projectUpdateArchive` | Written project updates |
| `projectStatusCreate` / `Update` / `Archive` | Project workflow statuses |
| `projectRelationCreate` / `Update` / `Delete` | Project-to-project relations |
| `createProjectUpdateReminder` | Nudge a user for an update |

### 2.5 Cycles — **API**

`cycleCreate`, `cycleUpdate`, `cycleArchive`, `cycleShiftAll`, `cycleStartUpcomingCycleToday`. Disable cycles for a team: `teamCyclesDelete` (“Deletes all cycle data for a team, disabling the cycles feature.”). (SDL)

Assign an issue to a cycle via `cycleId` on `issueCreate` / `issueUpdate`.

### 2.6 Initiatives — **API**, extra OAuth scopes for app actors

`initiativeCreate` / `Update` / `Archive` / `Unarchive` / `Delete`, `initiativeAddLabel` / `RemoveLabel`, `initiativeRelationCreate` (parent/child; “cannot create cycles or exceed maximum nesting depth”), `initiativeToProjectCreate`, `initiativeUpdateCreate` (written updates). App tokens need `initiative:read` / `initiative:write`. ([Agents](https://linear.app/developers/agents))

**Product:** Initiative *views* are Enterprise. ([Custom Views](https://linear.app/docs/custom-views)) Sub-initiatives are on the Business+ feature matrix. ([Pricing](https://linear.app/pricing))

`roadmapCreate` etc. exist but are `@deprecated(reason: "Roadmaps are deprecated, use initiatives instead.")`. (SDL)

### 2.7 Documents — **API**

`documentCreate`, `documentUpdate`, `documentDelete` (trash), `documentUnarchive`. Images in markdown are auto-uploaded. ([Upload a file](https://linear.app/developers/how-to-upload-a-file-to-linear))

Product-only: realtime collaborative editing, Linear Agent inline edits, version history. ([Documents](https://linear.app/docs/documents))

### 2.8 Attachments (external links on issues) — **API**

Designed for integrators. URL + issue id is idempotent: recreating the same URL updates the existing attachment. Query by URL via `attachmentsForURL`. ([Attachments](https://linear.app/developers/attachments))

| Mutation | Purpose |
| --- | --- |
| `attachmentCreate` / `attachmentUpdate` / `attachmentDelete` | Generic attachment + key-value `metadata` (rich modal: `title`, `messages`, `attributes`) |
| `attachmentLinkURL` | Link any URL; rich if a matching integration exists |
| `attachmentLinkGitHubPR` / `Issue`, `attachmentLinkGitLabMR`, `attachmentLinkSlack`, `attachmentLinkJiraIssue`, `attachmentLinkZendesk`, `attachmentLinkIntercom`, `attachmentLinkFront`, `attachmentLinkDiscord`, `attachmentLinkSalesforce` | Integration-aware rich cards + sync |
| `attachmentSyncToSlack` | Start Slack-thread ↔ comment-thread sync |

File blobs: `fileUpload` returns a pre-signed PUT URL; PUT must run server-side (CSP). Uploaded assets stay behind Linear auth. ([Upload a file](https://linear.app/developers/how-to-upload-a-file-to-linear), [Getting started — Accessing Images](https://linear.app/developers/graphql#accessing-images))

### 2.9 Customers and customer requests — **API**; intake integrations **plan-gated**

Product objects: `Customer`, `CustomerNeed` (a request attached to an Issue, optionally a Customer). ([Managing Customers](https://linear.app/developers/managing-customers), [Customer Requests](https://linear.app/docs/customer-requests))

| Mutation | Purpose |
| --- | --- |
| `customerCreate` / `customerUpdate` / `customerDelete` / `customerMerge` / `customerUpsert` / `customerUnsync` | Customers. Upsert merges on `id` / `externalId` / `slackChannelId` / `domains`. |
| `customerNeedCreate` / `Update` / `Delete` / `Archive` / `Unarchive` / `customerNeedCreateFromAttachment` | Requests. Can key by `customerExternalId` and create an attachment via `attachmentUrl`. |
| `customerTierCreate` / `Update` / `Delete` | Tiers |
| `customerStatusCreate` / `Update` / `Delete` | Statuses |

Feature is on **all plans**, but *creating requests from integrations* is gated: Slack/manual on Free+; Asks / Intercom / Zendesk / Front on Business+; Salesforce Service Cloud on Enterprise. ([Customer Requests FAQ](https://linear.app/docs/customer-requests))

Warehouse rETL via GraphQL is explicitly discouraged: “GraphQL is not optimized for bulk data transfers.” ([Customer Requests](https://linear.app/docs/customer-requests))

App actors need `customer:read` / `customer:write`. ([Agents](https://linear.app/developers/agents))

### 2.10 Teams, membership, workflow statuses — **API**

| Mutation | Purpose |
| --- | --- |
| `teamCreate` | “Default workflow states, labels, and other team resources are created alongside the team.” Optional `copySettingsFromTeamId`. |
| `teamUpdate` | Settings/properties. “Requires team owner or workspace admin permissions for most changes.” |
| `teamDelete` / `teamUnarchive` | Archive + scheduled deletion / undo |
| `teamMembershipCreate` / `Update` / `Delete` | Add/remove members |
| `workflowStateCreate` / `workflowStateUpdate` / `workflowStateArchive` | Team issue statuses |

Product: statuses live in fixed categories (Backlog / Unstarted / Started / Completed / Canceled / Duplicate / optional Triage). Duplicate is “a system-managed status that cannot be renamed or customized.” Archiving issues is automatic only. ([Issue status](https://linear.app/docs/configuring-workflows))

Queries used by agents: `team { states(filter: { type: { eq: "started" } }) }` to pick the first started status. ([Agent best practices](https://linear.app/developers/agent-best-practices))

### 2.11 Estimates — **API field + Product setting**

- Enable scale per team in product settings (Exponential / Fibonacci / Linear / T-shirt, optional extended + zero). ([Estimates](https://linear.app/docs/estimates))
- Set on an issue via `estimate: Int` on `issueCreate` / `issueUpdate`. Filter: `issues(filter: { estimate: { eq: 0 } })`. ([Filtering](https://linear.app/developers/filtering))
- There is **no** public `estimateScaleUpdate` mutation in the SDL; changing the team’s scale is a product/settings operation (`teamUpdate` may expose some team settings, but the documented path is Team Settings).

### 2.12 Relations and dependencies — **API**

`issueRelationCreate` / `issueRelationUpdate` / `issueRelationDelete`.

Product relation kinds: **blocked / blocking / related / duplicate**. Marking duplicate also moves the issue to the reserved Duplicate status. ([Issue relations](https://linear.app/docs/issue-relations))

### 2.13 Sub-issues — **API field + Product automation**

- Create/attach via `parentId` on `issueCreate` / `issueUpdate`. `subIssueSortOrder` sets position.
- Product automations (team Workflow settings, **not** a separate public “sub-issue automation API”): parent auto-close when all children done; children auto-close when parent done. Git status changes honor these. ([Parent and sub-issues](https://linear.app/docs/parent-and-sub-issues))

### 2.14 Views / filters — **API for saved views; display chrome is Product**

| Mutation | Purpose |
| --- | --- |
| `customViewCreate` / `customViewUpdate` / `customViewDelete` | Saved filtered views |
| `viewPreferencesCreate` / `Update` / `Delete` | Per-user/view display prefs |
| `favoriteCreate` / `Update` / `Delete` | Sidebar favorites |
| `notificationSubscriptionCreate` / `Update` | Subscribe to an entity, including a custom view |

Ad-hoc filtering is query-side (`issues(filter: …)`), not a “view object.” Native views (All Issues, Active, Backlog, My Issues, Inbox layout) are product. Initiative views are Enterprise. ([Custom Views](https://linear.app/docs/custom-views))

Insights and Dashboards are **product analytics**, not something you build by calling an Insights API: Insights = Business+ ([Insights](https://linear.app/docs/insights)); Dashboards = Enterprise ([Dashboards](https://linear.app/docs/dashboards)). CSV export of an Insight is a UI action.

### 2.15 Other useful public mutations

| Area | Mutations |
| --- | --- |
| Webhooks | `webhookCreate`, `webhookUpdate`, `webhookDelete`, `webhookRotateSecret` |
| Templates | `templateCreate` / `Update` / `Delete` |
| Time schedules (on-call → Triage responsibility) | `timeScheduleCreate` / `Update` / `Delete` / `timeScheduleUpsertExternal` |
| Git automation rules | `gitAutomationStateCreate` / `Update` / `Delete`, `gitAutomationTargetBranchCreate` / `Update` / `Delete` |
| Releases / pipelines | `releaseCreate` / `Update` / `Sync` / `Complete`, `releasePipelineCreate`, plus `*ByAccessKey` variants for CI |
| Users (admin) | `userUpdate`, `userChangeRole`, `userSuspend` / `Unsuspend`, `organizationInviteCreate` |
| Workspace | `organizationUpdate` (“most require the workspaceSettings admin permission”) |
| CSV export | `createCsvExportReport` (“Requires workspace admin export permission”) |
| Emoji | `emojiCreate` / `emojiDelete` |
| External links on project/initiative/team/cycle/release | `entityExternalLinkCreate` / `Update` / `Delete` |

Integrations (Slack, GitHub App, Jira, …) have connect mutations, but those are OAuth-handshake helpers, not a substitute for Linear’s first-party integration UI.

---

## 3. Webhooks

**Product + API.** “Linear provides webhooks which allow you to receive HTTP push notifications whenever data is created, updated or removed.” ([Webhooks](https://linear.app/developers/webhooks))

### 3.1 Who can create them

“Only workspace admins, or OAuth applications with the `admin` scope, can create or read webhooks.” OAuth apps can also preconfigure a webhook URL so each install gets a webhook automatically; de-authorize sends `OAuthApp` / `revoked`. ([Webhooks](https://linear.app/developers/webhooks))

API: `webhookCreate` with `url`, `teamId` **or** `allPublicTeams: true`, and `resourceTypes`.

### 3.2 Data-change events

Officially supported models: **Issues, Issue attachments, Issue comments, Issue labels, Comment reactions, Projects, Project updates, Documents, Initiatives, Initiative Updates, Cycles, Customers, Customer Requests, Users.** ([Webhooks](https://linear.app/developers/webhooks))

Product page is slightly older/narrower (“Issues, Comments, Issue attachments, Documents, Emoji reactions, Projects, Project updates, Cycles, Labels, Users and Issue SLAs”) — prefer the developer page. ([API and Webhooks](https://linear.app/docs/api-and-webhooks))

Convenience streams:

- `Issue SLA` — actions `set`, `highRisk`, `breached` ([Webhooks — Issue SLA](https://linear.app/developers/webhooks#issue-sla-fields))
- `OAuthApp revoked`

Agent-specific categories (OAuth app config, not `resourceTypes` on a workspace webhook): **Agent session events**, **Inbox notifications**, **Permission changes**. (§4)

### 3.3 Payload, signing, retries

- `POST` JSON, must answer **HTTP 200 within 5s**.
- Failures retry **3 times** with backoff **1 minute → 1 hour → 6 hours**. Persistent failure can disable the webhook (manual re-enable).
- Headers: `Linear-Delivery`, `Linear-Event`, `Linear-Signature` (HMAC-SHA256 of **raw** body), `Linear-Timestamp`.
- Body always has `action` (`create`/`update`/`remove` for data-change), `type`, `data`, `url`, `updatedFrom` (on update), `webhookTimestamp`.
- Verify signature with the webhook signing secret; reject if `webhookTimestamp` is older than ~60s (replay).
- Optional IP allowlist (Linear publishes a list; “We may occasionally update this list”).

Source: [Webhooks](https://linear.app/developers/webhooks)

SDK helper: `LinearWebhookClient` for Bun/Fastify/Express. ([SDK Webhooks](https://linear.app/developers/sdk-webhooks))

### 3.4 What you can trigger

Anything your consumer does after a 200: CI, sync to another tracker, Slack, custom triage, agent loops. Linear itself only delivers the event. Do **not** poll: “One thing that we especially discourage is polling the API to fetch updates. If you need to know when data updates in Linear, you should use our Webhook functionality.” ([Rate limiting](https://linear.app/developers/rate-limiting), [Getting started — Fetching Updates](https://linear.app/developers/graphql#fetching-updates))

---

## 4. Agents / AI integration

Two different things, often conflated:

| Thing | Kind | What it is |
| --- | --- | --- |
| **Linear Agent** (`@Linear`) | **Product** | First-party agent in chat (`⌘/Ctrl+J`), comments, Slack, Skills, Loops, coding sessions. Available on Free (“Agent platform / Linear Agent” on [Pricing](https://linear.app/pricing)). Not something you reimplement. ([Linear Agent](https://linear.app/docs/linear-agent)) |
| **Agents / app users you build** | **API, Preview** | Third-party agents that appear as workspace members. ([Agents](https://linear.app/developers/agents), [AI Agents](https://linear.app/docs/agents-in-linear)) |

### 4.1 How a custom agent is invoked

1. Install OAuth app with `actor=app`, enable **Agent session events** webhooks.
2. User **@mentions** the agent or **delegates** the issue (`delegate`, not `assignee`).
3. Linear creates an `AgentSession` and POSTs `AgentSessionEvent` (`created` or `prompted`) **only to that agent**.
4. Agent must return HTTP 200 in **5s**. First activity or `externalUrls` update must land within **10s** or the session is marked unresponsive. Follow-ups allowed for **30 minutes** before `stale` (recoverable by sending another activity).

Sources: [Agents](https://linear.app/developers/agents), [Agent interaction](https://linear.app/developers/agent-interaction), [Best practices](https://linear.app/developers/agent-best-practices)

Proactive sessions (not mentioned/delegated): `agentSessionCreateOnIssue`, `agentSessionCreateOnComment`.

Session states (Linear-managed from last activity; you do not set them): `pending`, `active`, `error`, `awaitingInput`, `complete`, `stale`.

### 4.2 How the agent talks back (not generic “tool calling”)

There is **no** OpenAI-style tool-call protocol hosted by Linear. The agent runs its own loop and **emits typed Agent Activities**:

| `content.type` | Role |
| --- | --- |
| `thought` | Internal note / ack. First response should be this. |
| `action` | Describes a tool the *agent* invoked (`action`, `parameter`, optional `result`). This is **display**, not Linear executing a tool. |
| `elicitation` | Ask the user a question (sets session to awaiting input) |
| `response` | Final result (Linear also creates a comment) |
| `error` | Failure |
| `prompt` | User-generated only. Agents cannot create this type. |

Mutation: `agentActivityCreate`. Query history: `agentSession { activities { … } }` — “Comments may not be reliable… rely on Agent Activities as these are frozen-in-time snapshots.” ([Best practices](https://linear.app/developers/agent-best-practices))

`ephemeral: true` allowed only on `thought` / `action`.

**Signals** (optional `signal` on an activity) ([Signals](https://linear.app/developers/agent-signals)):

- Human → agent: `stop` — halt immediately, then emit `response` or `error`.
- Agent → human: `auth` (link-account UI), `select` (multiple-choice elicitation). Schema also lists `continue`.

### 4.3 Claiming / updating issues

Recommended agent behavior ([Best practices](https://linear.app/developers/agent-best-practices)):

1. On `created`, emit `thought` immediately.
2. Use `promptContext` (formatted XML-ish string) plus `agentSession.issue`, `comment`, `previousComments`, `guidance`.
3. If the issue is not started/completed/canceled, move it to the team’s first `started` state via `issueUpdate`.
4. If no `Issue.delegate` is set and the agent is doing implementation, set itself as delegate (`delegateId`). If an *automation* delegated the agent, **stay in Triage** and leave human assignment alone.
5. Do the work with ordinary GraphQL (`issueUpdate`, `commentCreate`, `attachmentLinkGitHubPR`, …).
6. Optionally `agentSessionUpdate` with `externalUrls` (dashboard / PR) and `plan` (checklist). **Agent Plan API is a technology preview**; replace the whole plan array on each update. ([Agent interaction](https://linear.app/developers/agent-interaction#agent-plans))
7. Finish with `response`, or `elicitation` / `error`.

Repo matching helper: query `issueRepositorySuggestions` (agent supplies candidate repos; Linear ranks them). ([Agent interaction](https://linear.app/developers/agent-interaction#repository-suggestions))

### 4.4 “Agent Inbox”

Linear Inbox is a **product** notification inbox. ([Assign and delegate — Inbox](https://linear.app/docs/assigning-issues))

For a custom agent, subscribe to **Inbox Notifications**. Payload `type: "AppUserNotification"` with actions such as `issueMention`, `issueCommentMention`, `issueAssignedToYou`, `issueUnassignedFromYou`, `issueNewComment`, `issueStatusChanged`, reactions. ([Best practices — Inbox Notifications](https://linear.app/developers/agent-best-practices#inbox-notifications-webhooks))

That is the official stand-in for an “agent inbox”: webhook-driven, not a separate GraphQL Inbox product.

### 4.5 Guidance

Workspace / team markdown guidance is **product** (`Settings → Agents → Additional guidance`). It is injected into `created` webhooks as `guidance` / `<guidance>` in `promptContext`. How strictly an agent obeys it is up to the agent. ([AI Agents](https://linear.app/docs/agents-in-linear#guiding-agents))

### 4.6 First-party Linear Agent extras (Product, not your API)

Skills, Loops, coding sessions, connecting *outbound* MCP servers to Linear Agent, `@Linear` in Slack. Loops and several AI extras are Business+ and consume AI credits. ([Linear Agent](https://linear.app/docs/linear-agent), [Loops](https://linear.app/docs/loops), [Pricing](https://linear.app/pricing))

---

## 4b. Official MCP server

**Yes. Linear officially ships a hosted remote MCP server.** This is not a third-party project.

> “The Model Context Protocol (MCP) server provides a standardized interface that allows any compatible AI model or agent to access your Linear data… Linear's MCP server follows the authenticated remote MCP spec, so the server is centrally hosted and managed. The Linear MCP server has tools available for finding, creating, and updating objects in Linear like issues, projects, and comments — with more functionality on the way.”

([MCP server](https://linear.app/docs/mcp))

| Item | Fact |
| --- | --- |
| Read-write | `https://mcp.linear.app/mcp` (Streamable HTTP) |
| Read-only | `https://mcp.linear.app/mcp/readonly`, or `/mcp` with OAuth scope `read` |
| Auth | OAuth 2.1 + dynamic client registration, **or** `Authorization: Bearer <api key or OAuth token>` (including app-user tokens) |
| Deprecated | `https://mcp.linear.app/sse` |
| Plan | “MCP access” is listed under AI features on **all current plans** (Free included) on [Pricing](https://linear.app/pricing) |
| Enterprise IdP | Okta “MCP enterprise managed authentication” |

Official docs do **not** publish a frozen tool-name list; they describe capabilities (find/create/update issues, projects, comments) and example prompts (roadmap planning, standup comments, bug investigation, cycle summary, implementation plan + sub-issues). Treat MCP as a convenience façade over the same GraphQL data, not a second permission model.

Pricing also lists MCP as a first-party AI feature, distinct from third-party MCP servers such as community Linear MCP clones.

---

## 5. Product-side automations vs API-side

Build-it-yourself (API/webhooks) and turn-it-on (product) overlap. Do not assume a product automation is scriptable, or that an API can replace a plan-gated product feature without reimplementation.

| Capability | Product (settings / Linear Agent) | API / webhooks you can build |
| --- | --- | --- |
| React to issue/comment/label/project/cycle/doc/customer changes | — | Data-change webhooks + GraphQL mutations |
| SLA timers & risk colors | **Business+**. Rules in Settings → SLAs. No custom SLA names. Issue may have SLA **or** due date, not both. ([SLAs](https://linear.app/docs/sla)) | Consume `Issue SLA` webhooks (`set` / `highRisk` / `breached`). `slaType` on issue input. You cannot define SLA *rules* via a documented public mutation. |
| Triage queue | Team setting. Accept / duplicate / decline / snooze. ([Triage](https://linear.app/docs/triage)) | Create issues into triage (default if Triage is on). Update `stateId`. Duplicate via relations + canceled/duplicate state. |
| Triage Rules (if X then team/status/assignee/label/project/priority; can delegate to an agent) | **Business+** ([Triage](https://linear.app/docs/triage), [Assign and delegate](https://linear.app/docs/assigning-issues)) | Reimplement with webhooks + `issueUpdate`. |
| Triage Intelligence (LLM routing / duplicate hints) | **Business+** | Not exposed as an API you call; you could approximate with your own model + GraphQL search. |
| Triage Responsibility / on-call | **Business+**. Built-in PagerDuty, OpsGenie, Rootly, Incident.io. | `timeScheduleUpsertExternal` for a custom schedule. ([Triage](https://linear.app/docs/triage)) |
| GitHub/GitLab PR → status | Team **Workflows & automations → Pull request and commit automations**. Magic words, branch rules, linkbacks. ([GitHub](https://linear.app/docs/github)) | `gitAutomationStateCreate` / `gitAutomationTargetBranchCreate`; `attachmentLinkGitHubPR`. First-party GitHub App is still the normal path. |
| GitHub Issues two-way sync | Product integration (not GHES). Comments sync only on the synced thread. ([GitHub](https://linear.app/docs/github)) | You can build your own two-way sync with webhooks + mutations (you own conflict policy). |
| Auto-assign on create / on “copy git branch” | User Preferences / Code & reviews. “Linear doesn't currently support setting a default assignee for every newly created issue.” ([Assign and delegate](https://linear.app/docs/assigning-issues)) | Set `assigneeId` in `issueCreate`, or webhook-assign. |
| Parent/sub-issue auto-close | Team Workflow toggles | You can also do it yourself on webhooks. |
| Auto-close / auto-archive stale issues | Team setting; archive is **not** a manual action. ([Issue status](https://linear.app/docs/configuring-workflows)) | `issueArchive` exists if you want your own policy. |
| Recurring issues | Product composer / team settings | No dedicated public `recurringIssueCreate` in the SDL. |
| Loops (scheduled / issue-triggered Linear Agent jobs, optional outbound MCP) | **Business+**, AI credits. ([Loops](https://linear.app/docs/loops)) | Equivalent: your cron + webhooks + your agent. |
| Insights / Dashboards | Insights Business+; Dashboards Enterprise | Query issues yourself; or Enterprise **Airbyte** warehouse sync (12h min, full refresh only, no private-team exclude). ([Airbyte](https://linear.app/docs/airbyte), [Pricing](https://linear.app/pricing) “Data warehouse sync”) |
| Linear Asks (Slack/email/web intake) | Business; extra Slack/web-forms on Enterprise ([Linear Asks](https://linear.app/docs/linear-asks)) | `emailIntakeAddressCreate` exists; Asks UX is product. |
| Releases from CI | Product pipelines; Free capped at 15 pipelines. Pipeline **access key**, not a personal API key. ([Releases](https://linear.app/docs/releases), [Pricing](https://linear.app/pricing)) | `releaseSyncByAccessKey`, `releaseCompleteByAccessKey`. Official CLI: [linear/linear-release](https://github.com/linear/linear-release). |

---

## 6. Rate limits and plan / tier restrictions

### 6.1 API rate limits (all plans that have API access)

API and webhook access appear on the pricing matrix for **Free through Enterprise**. ([Pricing](https://linear.app/pricing))

Leaky-bucket limits ([Rate limiting](https://linear.app/developers/rate-limiting)):

| Auth | Requests / hour | Complexity points / hour | Bucket |
| --- | --- | --- | --- |
| API key | **2,500** in the table (prose on the same page also says “up to 5,000” — treat the table as the structured contract; confirm against response headers) | 3,000,000 | Per user (all that user’s keys share it) |
| OAuth app | 5,000 | 2,000,000 | Per user or app user |
| Unauthenticated | 600 | 100,000 | Per IP |

- Some operations have **lower per-endpoint** limits (`X-RateLimit-Endpoint-*` headers).
- Single-query complexity cap: **10,000** (always rejected above that).
- Complexity ≈ 1 per object + 0.1 per scalar, multiplied by connection page size (default 50).
- Workspace-level OAuth apps using actor authorization get **dynamic increases** based on paid-user count.
- Over limit → GraphQL HTTP 400, `errors[].extensions.code = "RATELIMITED"`.
- Higher limits: email Linear support, case by case.

**Practical implication for a Beads-like syncer:** webhook-first, filtered queries, `orderBy: updatedAt`, explicit `first: N`. Never per-issue poll.

### 6.2 Plan gates that affect what you can *meaningfully* customize

From [Pricing](https://linear.app/pricing) plus feature docs. “API and webhook access” itself is not Business-only.

| Feature | Free | Basic ($10/user/mo) | Business ($16) | Enterprise |
| --- | --- | --- | --- | --- |
| Issues / teams | 250 issues, 2 teams | Unlimited issues, 5 teams | Unlimited teams | + private teams, guests, SAML/SCIM |
| Agent platform, Linear Agent, MCP | Yes | Yes | Yes | Yes |
| Coding sessions, Loops | — | — | Yes, **AI credits** | Yes, AI credits |
| Triage Intelligence, Triage Rules, Triage Responsibility, Issue SLAs, Insights, Asks, Intercom/Zendesk | — | — | Yes | Yes |
| Dashboards, data warehouse (Airbyte), initiative views, private-issue sharing, GH Enterprise Cloud/Server extra setup, Salesforce add-on, web forms (Asks) | — | — | Partial / no | Yes |

Citations: [Pricing](https://linear.app/pricing), [SLAs](https://linear.app/docs/sla), [Triage](https://linear.app/docs/triage), [Insights](https://linear.app/docs/insights), [Dashboards](https://linear.app/docs/dashboards), [Loops](https://linear.app/docs/loops), [Custom Views](https://linear.app/docs/custom-views), [Assign and delegate](https://linear.app/docs/assigning-issues), [Airbyte](https://linear.app/docs/airbyte), [GitHub](https://linear.app/docs/github), [Customer Requests](https://linear.app/docs/customer-requests).

Free plan also limits file upload to 10MB; Basic+ unlimited. ([Pricing](https://linear.app/pricing))

---

## 7. What you cannot customize via API

Honest gaps, all grounded in official text or in the public SDL’s absence of a mutation.

| You cannot (via public API / agent) | Why |
| --- | --- |
| Replace Linear’s UI chrome, keyboard map, or native views | No UI-extension API. Custom Views are saved filters, not new navigation chrome. |
| Make Insights / Dashboards your own embeddable product | Product-only; Dashboards are Enterprise. ([Insights](https://linear.app/docs/insights), [Dashboards](https://linear.app/docs/dashboards)) |
| Let an agent sign in, open admin, or manage users | Explicit FAQ. ([AI Agents](https://linear.app/docs/agents-in-linear)) |
| Request `admin` on an `actor=app` token | ([Agents](https://linear.app/developers/agents)) |
| Rename/remove the Duplicate status | System-managed. ([Issue status](https://linear.app/docs/configuring-workflows)) |
| Give SLAs custom names | “No, we do not offer custom naming for SLAs.” ([SLAs FAQ](https://linear.app/docs/sla)) |
| Keep both a due date and an SLA on one issue | Mutually exclusive. ([SLAs](https://linear.app/docs/sla)) |
| Manually archive (product) | “Archiving is only automatic and is not available as a manual action.” API still has `issueArchive` for integrations. ([Issue status](https://linear.app/docs/configuring-workflows)) |
| Set a workspace-wide default assignee | “Linear doesn't currently support setting a default assignee for every newly created issue.” ([Assign and delegate](https://linear.app/docs/assigning-issues)) |
| Define SLA / Triage Rule / Loop / Asks form as a first-class public API resource | Documented as settings UI. You reimplement behavior with webhooks. |
| Bulk-load customers from a warehouse | No REST; GraphQL not for rETL. ([Customer Requests](https://linear.app/docs/customer-requests)) |
| Change billing, plans, seats, AI-credit purchase | Billing UI / sales. Agents are not billable seats, but humans and AI credits are. |
| SCIM/SAML/IP allowlists/audit-log configuration as a documented app integration | Enterprise **product** security. `organizationUpdate` exists but is not a substitute for IdP setup. |
| Exclude private teams from Airbyte | “There is no way to exclude access to private teams at this time.” ([Airbyte](https://linear.app/docs/airbyte)) |
| Two-way GitHub Issues sync on GHES; commit linking on GHES | Feature matrix. ([GitHub](https://linear.app/docs/github)) |
| Connect two Linear workspaces to one GitHub org | GitHub App install limit. ([GitHub FAQ](https://linear.app/docs/github)) |
| Rely on Agents API as GA | Developer Preview. Plans API is a technology preview. ([Agents](https://linear.app/developers/agents), [Agent interaction](https://linear.app/developers/agent-interaction)) |
| Treat uploaded files as public CDN | Auth-gated; download and self-host if you display outside Linear. ([Getting started](https://linear.app/developers/graphql#accessing-images)) |
| Use localhost webhook URLs | “publicly accessible HTTPS, non-localhost URL.” ([Webhooks](https://linear.app/developers/webhooks)) |

---

## 8. Practical customization patterns

### 8.1 Custom triage bot (Beads-style labels)

Map `needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix` onto Linear **labels** (API must use label UUIDs) plus optional workflow states.

Minimum build:

1. Team with Triage enabled (product).
2. `webhookCreate` for `Issue` + `Comment` (or OAuth app webhook).
3. On create: classify, `issueAddLabel`, maybe `issueUpdate` (`stateId`, `priority`, `delegateId` for an agent).
4. On Business+: prefer **Triage Rules** + **Triage Intelligence** instead of writing the router; keep the bot for Beads-specific vocabulary.

Agent-native variant: install your bot as `app:assignable` + `app:mentionable`, let humans (or a Loop / Triage Rule) **delegate** the issue, speak through Agent Activities.

### 8.2 Sync with git

**Prefer first-party GitHub/GitLab** for PR magic words, status automation, and (on GH.com / GHEC) Issues sync. ([GitHub](https://linear.app/docs/github))

API extras:

- `attachmentLinkGitHubPR` / `attachmentLinkGitLabMR` if you are the git host adapter.
- Agent: put the PR URL on `agentSessionUpdate.externalUrls`.
- CI releases: pipeline access key + [linear-release](https://github.com/linear/linear-release) / `releaseSyncByAccessKey`.
- Optional: `gitAutomationStateCreate` for extra branch→state rules.

### 8.3 Custom dashboards

| Need | Official path |
| --- | --- |
| In-app charts | Insights (Business+) inside Custom Views; Dashboards (Enterprise) |
| Warehouse BI | Airbyte Open Source, Enterprise, ≥12h, [linear-airbyte-source](https://github.com/linear/linear-airbyte-source) |
| Live operational board | Your app + GraphQL filters + webhooks (do not poll) |
| Saved team queues | `customViewCreate` |

You will not pixel-control Linear’s Insights UI.

### 8.4 Two-way sync with another tracker (including Beads)

Linear’s own two-way sync is the GitHub Issues product integration (and Jira/support tools). For Beads or anything else:

| Direction | Mechanism |
| --- | --- |
| Linear → other | Webhooks (`create`/`update`/`remove` + `updatedFrom`) |
| Other → Linear | `issueCreate` / `issueUpdate` / `commentCreate` / `issueRelationCreate` / `attachmentCreate` |
| Idempotent external id | Attachment URL, or `Customer.externalIds` for customers |
| Conflicts | You own them. Linear does not provide a sync-engine API. |

Importer (one-way into Linear): in-app Import/Export, or official CLI in [packages/import](https://github.com/linear/linear/tree/master/packages/import). Historical GitHub issues need the importer; live sync does not backfill. ([GitHub](https://linear.app/docs/github))

Official note for near-realtime mirrors: register a webhook; “Don’t poll updates for each issue… your application might get rate limited.” ([Getting started](https://linear.app/developers/graphql#fetching-updates))

### 8.5 Agent-driven workflow (closest to `bd` + AFK agents)

| Beads habit | Linear equivalent |
| --- | --- |
| `bd update --claim` | Human stays `assignee`; agent is `delegate` (`delegateId`) |
| `ready-for-agent` label | Label and/or delegate + `app:assignable` |
| `bd comment` / activity | `agentActivityCreate` (`thought` / `action` / `response`) plus optional `commentCreate` |
| `bd ready` (unblocked) | `issueRelation` blocked/blocking + filtered query / custom view |
| Parent/child | `parentId` |
| Local MCP / CLI | Official **Linear MCP** (`https://mcp.linear.app/mcp`) or GraphQL/`@linear/sdk` |
| Guidance in repo (`Agents.md`) | Workspace/team **Agent guidance** (injected into `promptContext`) |
| Background automation | Your webhook worker, **or** Business+ **Loops** |

Session contract to implement: webhook `created` → thought in 10s → work → `response`. Use Inbox Notification webhooks for unassign / new comments after the session.

---

## Official repos (primary)

| Repo | Role |
| --- | --- |
| [github.com/linear/linear](https://github.com/linear/linear) | `@linear/sdk`, published `schema.graphql`, importer package |
| [github.com/linear/weather-bot](https://github.com/linear/weather-bot) | Sample agent |
| [github.com/linear/claude-managed-agents-demo](https://github.com/linear/claude-managed-agents-demo) | Agents SDK + Claude Managed Agents |
| [github.com/linear/linear-release](https://github.com/linear/linear-release) | CI release tracker |
| [github.com/linear/linear-airbyte-source](https://github.com/linear/linear-airbyte-source) | Enterprise warehouse source |
| [github.com/linear/linear-zapier](https://github.com/linear/linear-zapier) | Official Zapier app |

Developer hub: [linear.app/developers](https://linear.app/developers) (legacy `developers.linear.app` redirects here).

---

## What this means for us

We already run a **local, git-backed** tracker (Beads / `bd`) with typed issues, parent/child, blockers, claim/close, and **triage labels** (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). Linear can express that model, but it does not replace Beads 1:1.

**Linear API is enough to reproduce our *workflow mechanics*:** create/update issues, comments, labels, parent/child, blocked-by, estimates, projects/cycles, saved views, and a webhook-driven triage/agent loop. The Agents API is specifically designed for “human owns, agent is delegate,” which matches `bd update --claim` better than “assign the bot.” Official MCP means Cursor/Claude/Codex can talk to Linear without us hosting a server.

**Linear will not give us Beads’ local properties:** no offline Dolt DB, no `refs/dolt/data`, no `bd ready` as a single local command, no zero-SaaS operation. Rate limits, OAuth refresh (24h access tokens since the 2026-04-01 migration), and webhook delivery semantics become production concerns. Agents API is still Preview.

**Plan math for a small team:** Free is enough to *try* GraphQL, webhooks, MCP, and Linear Agent, but 250 issues / 2 teams is a hard ceiling. Basic unlocks unlimited issues. The automations that would save us from writing a triage bot (Triage Rules, Intelligence, SLAs, Insights, Loops) start at **Business**. Warehouse-grade custom dashboards are **Enterprise**.

**Recommended evaluation, not a migration plan:**

1. Keep Beads as source of truth until we have a written sync contract.
2. If we trial Linear, install a **single `actor=app` agent** that understands our five triage labels and speaks Agent Activities — do not poll.
3. Use first-party GitHub integration rather than writing PR sync.
4. Use official MCP for interactive agents; use GraphQL + webhooks for deterministic automation.
5. Treat Linear Agent + Loops as optional product sugar on Business, not as something we can OSS-replace inside Linear’s UI.

**Bottom line:** Linear’s API can customize *issue data, automation, git links, and first-class agent sessions*. It cannot customize Linear-the-product (chrome, Insights, billing, most admin/security). It can *host* a Beads-like agent workflow; it cannot *be* Beads.

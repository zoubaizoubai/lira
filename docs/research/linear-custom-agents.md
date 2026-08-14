# Linear custom agents (research note)

**Question:** What can we customize by building our own Linear agent, especially on Free, and does that close the gaps in [linear-free-plan-mapping.md](./linear-free-plan-mapping.md)?

**Audience:** Beads shop evaluating Linear. Not an implementation plan.

**Sources:** Official Linear developer + product docs, 2026-08-13.

**Status:** Agents APIs are a **Developer Preview** and may change before GA. ([Agents](https://linear.app/developers/agents))

---

## Two different “agents”

| | **Linear Agent (`@Linear`)** | **Custom agent (app user you build)** |
| --- | --- | --- |
| Kind | First-party product | OAuth app with `actor=app` |
| On Free? | Yes — “Linear Agent” + “Agent platform” on [Pricing](https://linear.app/pricing) | Yes — developing/installing agents is free; they are **not billable seats** |
| Brain | Linear-hosted | **Yours** (model, server, tools) |
| How users talk to it | `⌘/Ctrl+J` chat, `@Linear` in comments/Slack, Skills, Loops, coding sessions | `@mention` or **delegate** (assign sets `delegate`, not `assignee`) |
| Extra paid bits | Loops, Triage Intelligence, some AI extras + **AI credits** | None from Linear. You pay your own LLM/hosting. |
| Docs | [Linear Agent](https://linear.app/docs/linear-agent) | [Agents](https://linear.app/developers/agents), [AI Agents](https://linear.app/docs/agents-in-linear) |

Do not conflate them. Customizing `@Linear` = Skills / Guidance / outbound MCP / Loops. Building a **custom agent** = you appear as a workspace member with your own session UI.

Official sample: [linear/weather-bot](https://github.com/linear/weather-bot).

---

## What a custom agent is

An **app user**. Admins install it and pick teams. Anyone on those teams can mention or delegate it. Humans stay `assignee`; the agent is `delegate`. ([AI Agents](https://linear.app/docs/agents-in-linear), [Assign and delegate](https://linear.app/docs/assigning-issues))

Hard product limits: **cannot sign in, cannot use admin, cannot manage users.** `actor=app` **cannot also request `admin`.** ([AI Agents FAQ](https://linear.app/docs/agents-in-linear), [Agents — Actor and scopes](https://linear.app/developers/agents#actor-and-scopes))

Install requires a workspace **admin** (Free: everyone is an admin).

### Scopes (on top of `read` / `write` / `issues:create` / …)

| Scope | Effect |
| --- | --- |
| `app:assignable` | Can be delegated on issues and added to projects |
| `app:mentionable` | Can be @mentioned in issues, documents, editors |
| `customer:read` / `customer:write` | Customer objects |
| `initiative:read` / `initiative:write` | Initiatives |

Each install has a unique app-user id per workspace (`viewer { id }`). Admins can revoke team access; subscribe to **Permission changes**.

---

## Runtime (this is the customizable surface)

1. Create an OAuth app, enable **Agent session events**.
2. User mentions or delegates → Linear creates an `AgentSession` and POSTs `AgentSessionEvent` (`created` or `prompted`) **only to you**.
3. You must HTTP 200 in **5s**. First activity or `externalUrls` update in **10s**, or the session is **unresponsive**. Later activities allowed for **30 minutes** before `stale` (recoverable).
4. You run your own loop (LLM + tools + GraphQL). Linear does **not** host tool-calling.
5. You emit typed **Agent Activities** via `agentActivityCreate`.

Sources: [Agents](https://linear.app/developers/agents), [Agent interaction](https://linear.app/developers/agent-interaction), [Best practices](https://linear.app/developers/agent-best-practices)

Session states (Linear-managed from last activity; you do not set them): `pending`, `active`, `error`, `awaitingInput`, `complete`, `stale`.

Proactive (not mentioned/delegated): `agentSessionCreateOnIssue`, `agentSessionCreateOnComment`.

Enabling the webhook category **turns on Agent Session UI** even if you are only debugging.

### Activities you can emit

| `content.type` | Meaning |
| --- | --- |
| `thought` | Ack / internal note. First response should be this. |
| `action` | **Display** of a tool *you* ran (`action`, `parameter`, optional `result`). Linear does not execute it. |
| `elicitation` | Ask the user (session → awaiting input) |
| `response` | Final result (Linear also posts a comment) |
| `error` | Failure |
| `prompt` | User-only. Agents cannot create this. |

Optional: `ephemeral` on `thought`/`action`; `signal` (`auth`, `select`, `stop`, schema also lists `continue`). [Signals](https://linear.app/developers/agent-signals)

Optional session extras (preview / evolving):

- `agentSessionUpdate.externalUrls` — “Open” in your dashboard / PR URL
- `plan` — session checklist; **replace the whole array**; technology preview

Inbox for the agent = **Inbox Notifications** webhooks (`AppUserNotification`: mention, new comment, assigned/unassigned, status, reactions). There is no separate Agent Inbox GraphQL product.

Workspace / team **Additional guidance** markdown is injected as `guidance` / `<guidance>` in `promptContext`. Obeying it is up to your agent. ([Guiding Agents](https://linear.app/docs/agents-in-linear#guiding-agents))

Helper: `issueRepositorySuggestions` — you pass candidate repos, Linear ranks them.

---

## What you can actually customize

The agent can do anything the GraphQL API allows **as that app user**, plus your own side effects (git, deploy, Slack, Beads, timesheets elsewhere).

Typical customizations:

| Customization | How |
| --- | --- |
| Coding agent | Delegate → clone, PR, `attachmentLinkGitHubPR`, put PR on `externalUrls` |
| Triage bot | Inbox/session webhook → label, priority, state, ask via `elicitation` (reimplements Business **Triage rules**) |
| Spec / split work | Write a Document, create sub-issues, set `parentId` |
| Standup / status | Comment, project update, Pulse-style text |
| Ask-the-human | `elicitation` + `select` signal |
| Background jobs | Your cron + `agentSessionCreateOnIssue` (reimplements **Loops**) |
| Extra tools | Your MCP / CLI / HTTP; show them as `action` activities |

Official MCP (`https://mcp.linear.app/mcp`) is the **other** path: an external agent (Claude, Grok, …) talks to Linear without Agent Session UI. Also on Free. [MCP](https://linear.app/docs/mcp)

---

## What custom agents do **not** fix (Free mapping leftovers)

Custom agents wrap existing objects. They do not add product types.

| Gap from Free mapping | Can a custom agent close it? |
| --- | --- |
| No issue types (task/bug/需求) | No. Still labels. Agent can *apply* labels consistently. |
| No 工时 / timesheet | **No on any plan.** Agent can comment “spent 3h” or write Harvest/Everhour; Linear still has no hours field. `timeSchedule` is on-call. |
| 250-issue cap | **No.** Every sub-issue the agent creates still counts. |
| 2 teams | **No.** |
| 10MB uploads | **No.** |
| Guests / Asks / private teams | **No.** |
| Insights / Dashboards | **No.** You can compute your own metrics outside Linear. |
| SLA rules | Cannot define Linear SLA rules. Can implement your own timers outside. |
| Sign-in / admin / users | Forbidden. |
| Recurring issues API | Still product-only. |
| Preview stability | Session/plan APIs may change. |

So: a custom agent is a **coworker + webhook brain**, not a way to turn Free into Jira.

---

## Free-plan specifics

From [Pricing](https://linear.app/pricing) + agent docs:

- **Agent platform** and **MCP access** are on Free.
- Agents are **not** seats.
- “It does not cost anything to develop agents in Linear.”
- Loops / Triage Intelligence / several first-party AI extras are **not** Free (Business+ and/or AI credits).
- Insights sliced by Delegate (how much work agents handle) is **Business+**.
- You still hit 250 issues if the agent is prolific.

---

## Beads implication

If the reason to leave Beads is “we want an in-tracker coding/triage coworker with session UI,” custom agents + official MCP are the real Linear delta.

If the reason is “traditional 任务池 / 工时 / 需求模块,” a custom agent will not grow those objects. Keep Beads as SoT, or treat Linear as a projection, or accept labels + points.

Do not run two sources of truth (Beads *and* Linear issues) unless one side is clearly a mirror.

---

## Sources

- https://linear.app/developers/agents
- https://linear.app/developers/agent-interaction
- https://linear.app/developers/agent-best-practices
- https://linear.app/developers/agent-signals
- https://linear.app/developers/oauth-2-0-authentication
- https://linear.app/docs/agents-in-linear
- https://linear.app/docs/linear-agent
- https://linear.app/docs/assigning-issues
- https://linear.app/docs/mcp
- https://linear.app/docs/loops
- https://linear.app/pricing
- https://github.com/linear/weather-bot

# Linear Free vs traditional tracker concepts

**Question:** Can traditional tracker concepts (任务池, bug 池, 需求, 文档, 子任务, 工时) map perfectly onto Linear’s **Free** plan?

**Audience:** Small team already on Beads (`bd`), evaluating Linear Free as a hosted tracker.

**Sources:** Linear official primary sources only — [Pricing](https://linear.app/pricing), [docs](https://linear.app/docs), [developers](https://linear.app/developers). Accessed 2026-08-13.

**Overall verdict:** **Not a match** if you need a traditional shop (typed pools, guests, hours, SLAs, long-lived history). Individual concepts are **close** except **工时**, which does **not** exist. The 250-issue and 2-team caps would break Beads-style parent/child breakdown long before feature gaps do.

---

## Verdicts (one line each)

| Traditional concept | Linear entity | Free? | Verdict |
| --- | --- | --- | --- |
| 1. 任务池 / task pool | Team **Backlog** status + default Backlog view | Yes | **Close** — one backlog per team, not a separate pool object |
| 2. bug 池 / bug pool | Issues + **Bug** label / template + label or custom view | Yes | **Close** — no issue types; Insights for bug mix is Business+ |
| 3. 需求 / requirements | Issues + **Projects** + **Customer Requests** | Yes (manual / Slack intake) | **Close** — no requirements module; Asks / support ingest is paid |
| 4. 文档 / specs / wiki | **Documents** on teams, projects, initiatives, issues, cycles | Yes | **Close** — attached to work, not a standalone wiki |
| 5. 子任务 / parent-child | **Parent + sub-issues** | Yes | **Close** — full issues (count toward 250), not lightweight tasks |
| 6. 工时 / time tracking | **Estimates** (size/complexity points) only | Estimates yes; hours no | **Not a match** — points ≠ logged hours |

---

## 1. 任务池 / task pool (backlog of work items)

| | |
| --- | --- |
| **Linear entity** | Team **Backlog** workflow category + default **Backlog** view (`G` then `B`) |
| **On Free?** | Yes. Issues, workflows, and the team Backlog view are core. |
| **How to model** | Keep unscheduled work as issues in a Backlog-category status (default for new issues). Add extra Backlog statuses (e.g. Icebox). Moving an issue into a cycle promotes it to active (`To do`). Optional: enable **Triage** as an inbox *before* the backlog. |
| **What does not map** | No first-class “pool” object. One backlog per **team**, and Free allows only **2 teams**. Triage issues are excluded from views unless you filter them back in. The **250-issue** cap is the real pool ceiling. |
| **Source** | [Team pages](https://linear.app/docs/default-team-pages), [Issue status](https://linear.app/docs/configuring-workflows), [Triage](https://linear.app/docs/triage), [Pricing](https://linear.app/pricing) |

**Beads note:** Beads open list ≈ Linear team Backlog. Beads does not force a team split; Linear does.

---

## 2. bug 池 / bug pool

| | |
| --- | --- |
| **Linear entity** | Same **Issue** object, categorized by workspace **label** (Linear’s example is `"Bug"`) and/or a **Bug Report** template; browsed via **label view** or a saved **custom view** |
| **On Free?** | Labels, templates, label views, and custom issue views: yes. Native issue types: **no**. |
| **How to model** | Create a workspace label `Bug` (or a `Type/` label group with `Bug`). Optional Bug template that pre-sets that label. Filter `label=bug` or open the label page (`O` then `L`). Linear’s own project example is “a `bug` view that filters for all issues with the ‘bug’ label.” |
| **What does not map** | No Beads-style `--type=bug`. Reserved names include `"hours"` / `"estimate"` / `"effort"` — you cannot name a label those words. **Insights** (bug vs feature mix, fix speed) is **Business+**. **Asks** intake and **Zendesk/Intercom** are **Business+**. **SLAs** for “bugs fixed in N hours” are **Business+**. Every bug still counts toward **250 issues**. |
| **Source** | [Issue labels](https://linear.app/docs/labels), [Label views](https://linear.app/docs/label-views), [Issue templates](https://linear.app/docs/issue-templates), [Projects](https://linear.app/docs/projects) (bug view example), [Insights](https://linear.app/docs/insights), [Pricing](https://linear.app/pricing) |

---

## 3. 需求 / requirements / feature requests

| | |
| --- | --- |
| **Linear entity** | **Issues** (“feature work”, “internal requests”) + **Projects** (a feature launch / shared outcome) + **Customer Requests** (feedback linked to issues/projects) |
| **On Free?** | Issues, projects, and Customer Requests are listed as core / all-plan. On Free you can create requests **manually** and **from Slack**. Intercom / Zendesk / Front / Asks require **Business+**; Salesforce is higher still. |
| **How to model** | One issue per request; group a launch as a **Project** (optional spec document + milestones). Link **Customer Requests** to that issue/project. Do **not** spend the second Free team on “Product” unless you accept a 2-team workspace forever. |
| **What does not map** | No dedicated requirements / PRD object with approval gates. **Asks** (Slack/email/web intake) is **Business+**. Support-tool ingest is **Business+**. **Sub-initiatives** (nested programs) are **Enterprise**. A second team for “需求” burns half the Free team budget. |
| **Source** | [Concepts](https://linear.app/docs/conceptual-model), [Projects](https://linear.app/docs/projects), [Customer Requests](https://linear.app/docs/customer-requests) (plan FAQ), [Linear Asks](https://linear.app/docs/linear-asks), [Pricing](https://linear.app/pricing) |

---

## 4. 文档 / documents / specs / wiki

| | |
| --- | --- |
| **Linear entity** | **Documents** attached to **projects, initiatives, teams, issues, or cycles**; team home can pin docs and links |
| **On Free?** | Yes. Documents are not plan-gated on [Pricing](https://linear.app/pricing). Pulse (project/initiative updates) is explicitly “available on all Linear plans.” |
| **How to model** | Specs → project documents. Runbooks / meeting notes / wiki-like pages → **team documents**. Complex issue write-ups → issue document instead of a long description. `@mention` docs from issues. |
| **What does not map** | Not a standalone wiki/KB (no space tree independent of work). Docs live on work objects. **File upload is 10MB on Free** (unlimited on Basic+). Email-created issues: attachments **25MB**, body **250,000** characters. CSV export does **not** include attachment files. |
| **Source** | [Documents](https://linear.app/docs/documents), [Teams](https://linear.app/docs/teams) (team documents), [Pulse](https://linear.app/docs/pulse), [Create issues](https://linear.app/docs/creating-issues) (email 25MB), [Exporting data](https://linear.app/docs/exporting-data), [Pricing](https://linear.app/pricing) (10MB) |

---

## 5. 子任务 / subtasks / parent-child issues

| | |
| --- | --- |
| **Linear entity** | **Parent issue + sub-issues** (first-class issues with a parent). Relations **blocked / blocking / related / duplicate** are separate. |
| **On Free?** | Yes. Parent/sub-issues are not plan-gated. |
| **How to model** | Use sub-issues when work is “too large to be a single issue but too small to be a project.” Optional parent auto-close / sub-issue auto-close in team workflow settings. Convert a swollen parent to a **Project** (sub-issue links are removed). |
| **What does not map** | Each sub-issue is a **full issue** and therefore consumes the **250** quota — Beads-style epic → many children dies fast. Editor checklists are *not* issues. Labels are **not** inherited. Official docs do not document unlimited nested trees the way Beads `--parent` does; oversized work is pushed to **Projects**. |
| **Source** | [Parent and sub-issues](https://linear.app/docs/parent-and-sub-issues), [Issue relations](https://linear.app/docs/issue-relations), [Pricing](https://linear.app/pricing) |

---

## 6. 工时 / time tracking / work hours / estimates

| | |
| --- | --- |
| **Linear entity** | **Estimates** = complexity / size points. Official wording: *“When you see the word effort, that refers to estimate.”* |
| **On Free?** | Estimates: yes (team setting). Logged hours / timesheets: **do not exist on any plan** in official docs. |
| **How to model (what you *can* do)** | Enable Estimates on the team: Exponential / Fibonacci / Linear / T-shirt (+ optional extended scale, zero estimates). Use points for cycle/project “effort” graphs. Use **due dates** (`Shift` `D`) for calendar deadlines. |
| **What does not map (工时 ≠ estimate)** | No hours logged, remaining hours, timesheet, billable time, or per-person capacity in hours. Unestimated issues default to **1 point**, not 0 hours. T-shirt maps to Fibonacci numbers, not hours. **SLA** “24 hour / 1 week” is a **deadline**, and SLAs are **Business+**. Insights **Cycle Time / Lead Time** are elapsed calendar time and are **Business+**. OAuth scope `timeSchedule:write` is **on-call / triage rotation**, not work-hour logging. CSV / Google Sheets export **Estimate**, not hours. Linear even **reserves** the label name `"hours"` so you cannot fake a field that way. |
| **Source** | [Estimates](https://linear.app/docs/estimates), [Due dates](https://linear.app/docs/due-dates), [SLAs](https://linear.app/docs/sla), [Insights](https://linear.app/docs/insights), [Triage](https://linear.app/docs/triage) (`timeScheduleUpsertExternal`), [OAuth](https://linear.app/developers/oauth-2-0-authentication) (`timeSchedule:write`), [Google Sheets](https://linear.app/docs/google-sheets) (“Track time” = timestamps), [Exporting data](https://linear.app/docs/exporting-data), [Labels](https://linear.app/docs/labels) (reserved `"hours"`) |

---

## Free-plan hard limits (shop-breakers)

From [Pricing](https://linear.app/pricing) plus the cited docs. “Core” on the pricing matrix = present on Free unless a doc says otherwise.

| Limit | Free | What breaks |
| --- | --- | --- |
| **Issues** | **250**; then you cannot create more ([Billing](https://linear.app/docs/billing-and-plans): same cap after downgrade) | Traditional shops + Beads parent/child trees. Official docs do **not** say whether archived issues still count. Sub-issues **are** issues. |
| **Teams** | **2** ([Teams](https://linear.app/docs/teams#team-limits)) | Separate Eng / Bugs / Product / Ops teams. |
| **Members** | Unlimited, but **every user is an Admin** | No Member vs Admin split ([Members and roles](https://linear.app/docs/members-roles)). |
| **Guests** | **No** (Business+) | Clients / contractors without full workspace access. |
| **Private teams** | **No** (Business+) | Confidential work. |
| **Sub-teams** | **No** (Business 1 level / Enterprise 5) | Org hierarchy. |
| **Admin roles / team owners** | Admin roles start at **Basic**; team owners **Business+** | Permission model. |
| **Custom views** | Issue/project custom views: yes. **Initiative views: Enterprise only** | Saved filtered boards are OK; initiative saved views are not. |
| **Initiatives** | Yes (core). **Sub-initiatives: Enterprise** | Company OKR trees. |
| **Cycles** | Yes (core), 1–8 weeks, max 15 upcoming | Sprint-like planning works. |
| **Projects** | Yes (core). One project per issue | Feature packaging works. |
| **Customers** | Yes; Free intake = **manual + Slack** only | No Asks / Zendesk / Intercom on Free. |
| **SLAs** | **No** (Business+) | Timed bug/response commitments. |
| **Time tracking** | **None** (any plan) | 工时 / timesheets. Estimates only. |
| **Documents** | Yes | Specs/runbooks OK; not a wiki product. |
| **File upload** | **10MB** (unlimited on Basic+) | Design dumps, recordings, large attachments. |
| **Email attachments** | **25MB**; body **250k** chars | Fat bug reports by mail. |
| **Triage automation** | Basic Triage inbox: yes. **Rules / responsibility / Intelligence: Business+** | Auto-routing incoming bugs. |
| **Insights / Dashboards** | Insights **Business+**; Dashboards **Enterprise** | Bug mix, estimate accuracy, cycle time. |
| **Asks** | **No** (Business+) | Slack/email/web request portal. |
| **API / webhooks** | Yes (core) | Fine for agents; still bound by 250 issues. |
| **Pulse / project updates** | Yes (all plans) | Status reporting works. |

---

## Beads → Linear Free (practical)

| Beads | Linear Free stand-in |
| --- | --- |
| `--type=bug\|feature\|task` | Workspace **label group** `Type/…` + templates |
| Open list / ready queue | Team **Backlog** + optional **Triage** |
| `--parent` / children | **Sub-issues** (each burns an issue slot) |
| Epic | Prefer **Project** once it is more than a handful of issues |
| Specs / CONTEXT | **Team or project Documents** |
| Hours / remaining effort | **Does not exist** — only **estimate points** |
| Guests / extra departments | Need **Business** (guests, extra teams) or stay one/two-team |

**Do not expect a perfect map.** Free is enough to *try* Linear’s issue/project/cycle/document model. It is **not** enough to run a traditional multi-pool shop with hours, guests, or more than a couple hundred tickets.

---

## Sources (primary)

- https://linear.app/pricing
- https://linear.app/docs/billing-and-plans
- https://linear.app/docs/conceptual-model
- https://linear.app/docs/default-team-pages
- https://linear.app/docs/configuring-workflows
- https://linear.app/docs/teams
- https://linear.app/docs/members-roles
- https://linear.app/docs/private-teams
- https://linear.app/docs/sub-teams
- https://linear.app/docs/labels
- https://linear.app/docs/label-views
- https://linear.app/docs/custom-views
- https://linear.app/docs/issue-templates
- https://linear.app/docs/parent-and-sub-issues
- https://linear.app/docs/issue-relations
- https://linear.app/docs/projects
- https://linear.app/docs/initiatives
- https://linear.app/docs/sub-initiatives
- https://linear.app/docs/use-cycles
- https://linear.app/docs/documents
- https://linear.app/docs/estimates
- https://linear.app/docs/due-dates
- https://linear.app/docs/sla
- https://linear.app/docs/customer-requests
- https://linear.app/docs/linear-asks
- https://linear.app/docs/triage
- https://linear.app/docs/insights
- https://linear.app/docs/dashboards
- https://linear.app/docs/pulse
- https://linear.app/docs/creating-issues
- https://linear.app/docs/exporting-data
- https://linear.app/docs/google-sheets
- https://linear.app/docs/api-and-webhooks
- https://linear.app/developers/graphql
- https://linear.app/developers/oauth-2-0-authentication

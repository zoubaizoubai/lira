import { error } from '@sveltejs/kit';
import {
	TYPE_GROUP_NAME,
	POOLS,
	type Pool,
	exclusiveTypeLabelIds,
	buildIssueCreateInput,
	pickExistingPoolLabel,
	pickTypeGroup,
	type IssueCreateFields
} from '$lib/catalog';
import { linearTeamId } from './env';
import { refreshTokens, type TokenSet } from './oauth';

export class LinearHttpError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
		this.name = 'LinearHttpError';
	}
}

type GqlError = { message: string };

async function graphqlOnce<T>(
	accessToken: string,
	query: string,
	variables?: Record<string, unknown>
): Promise<T> {
	const res = await fetch('https://api.linear.app/graphql', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			authorization: `Bearer ${accessToken}`
		},
		body: JSON.stringify({ query, variables })
	});
	if (res.status === 401) throw new LinearHttpError(401, 'Linear 登录已过期');
	if (res.status === 429) throw new LinearHttpError(429, 'Linear 请求过于频繁，请稍后再试。');
	const json = (await res.json()) as { data?: T; errors?: GqlError[] };
	if (!res.ok || json.errors?.length) {
		const msg = json.errors?.map((e) => e.message).join('; ') || `Linear GraphQL ${res.status}`;
		if (/rate limit/i.test(msg)) throw new LinearHttpError(429, 'Linear 请求过于频繁，请稍后再试。');
		throw new LinearHttpError(res.status || 400, msg);
	}
	if (!json.data) throw new LinearHttpError(500, 'Linear 返回空数据');
	return json.data;
}

export type Viewer = {
	id: string;
	name: string;
	email: string | null;
	avatarUrl: string | null;
};

export type TypeLabels = Record<Pool, { id: string; name: string }>;

export type TeamMember = {
	id: string;
	name: string;
	email: string | null;
	avatarUrl: string | null;
};

export type LinearIssue = {
	id: string;
	identifier: string;
	title: string;
	description: string | null;
	priority: number;
	url: string;
	state: { id: string; name: string; type: string; position: number };
	assignee: TeamMember | null;
	labels: { nodes: { id: string; name: string; parent: { id: string; name: string } | null }[] };
	project: { id: string; name: string } | null;
};

export class LinearClient {
	private labelCache: TypeLabels | null = null;

	constructor(
		private tokens: TokenSet,
		private persist: (tokens: TokenSet) => Promise<void>
	) {}

	private async gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
		try {
			return await graphqlOnce<T>(this.tokens.accessToken, query, variables);
		} catch (err) {
			if (err instanceof LinearHttpError && err.status === 401 && this.tokens.refreshToken) {
				const next = await refreshTokens(this.tokens.refreshToken);
				this.tokens = next;
				await this.persist(next);
				return graphqlOnce<T>(next.accessToken, query, variables);
			}
			throw err;
		}
	}

	async viewer(): Promise<Viewer> {
		const data = await this.gql<{ viewer: Viewer }>(`query { viewer { id name email avatarUrl } }`);
		return data.viewer;
	}

	async resolveTeam(): Promise<{ id: string; name: string }> {
		const pinned = linearTeamId();
		if (pinned) {
			const data = await this.gql<{ team: { id: string; name: string } | null }>(
				`query ($id: String!) { team(id: $id) { id name } }`,
				{ id: pinned }
			);
			if (!data.team) throw new LinearHttpError(404, 'LINEAR_TEAM_ID 无效');
			return data.team;
		}
		const data = await this.gql<{
			viewer: { teams: { nodes: { id: string; name: string }[] } };
		}>(`query { viewer { teams { nodes { id name } } } }`);
		const team = data.viewer.teams.nodes[0];
		if (!team) throw new LinearHttpError(400, '这个 Linear 账号下没有 Team');
		return team;
	}

	async teamContext(teamId: string) {
		const data = await this.gql<{
			team: {
				states: { nodes: { id: string; name: string; type: string; position: number }[] };
				members: { nodes: TeamMember[] };
			};
		}>(
			`query ($id: String!) {
				team(id: $id) {
					states { nodes { id name type position } }
					members { nodes { id name email avatarUrl } }
				}
			}`,
			{ id: teamId }
		);
		return {
			states: data.team.states.nodes,
			members: data.team.members.nodes
		};
	}

	private async listPoolLabels() {
		const names = [TYPE_GROUP_NAME, ...Object.values(POOLS).map((pool) => pool.labelName)];
		const data = await this.gql<{
			issueLabels: {
				nodes: {
					id: string;
					name: string;
					isGroup: boolean;
					parent: { id: string; name: string } | null;
				}[];
			};
		}>(
			`query ($names: [String!]!) {
				issueLabels(first: 50, filter: { name: { in: $names } }) {
					nodes { id name isGroup parent { id name } }
				}
			}`,
			{ names }
		);
		return data.issueLabels.nodes.map((label) => ({ ...label, children: [] as { id: string; name: string; isGroup: boolean }[] }));
	}

	private async labelChildren(parentId: string) {
		const data = await this.gql<{
			issueLabel: { children: { nodes: { id: string; name: string; isGroup: boolean }[] } } | null;
		}>(
			`query ($id: String!) {
				issueLabel(id: $id) {
					children(first: 20) { nodes { id name isGroup } }
				}
			}`,
			{ id: parentId }
		);
		return data.issueLabel?.children.nodes ?? [];
	}

	private async ungroupLabel(id: string) {
		const data = await this.gql<{
			issueLabelUpdate: { issueLabel: { id: string; name: string; isGroup: boolean; parent: { id: string; name: string } | null } };
		}>(
			`mutation ($id: String!) {
				issueLabelUpdate(id: $id, input: { isGroup: false }) {
					issueLabel { id name isGroup parent { id name } }
				}
			}`,
			{ id }
		);
		return data.issueLabelUpdate.issueLabel;
	}

	private async createLabel(input: { name: string; parentId?: string; isGroup?: boolean }) {
		try {
			const data = await this.gql<{
				issueLabelCreate: {
					issueLabel: { id: string; name: string; isGroup: boolean; parent: { id: string; name: string } | null };
				};
			}>(
				`mutation ($input: IssueLabelCreateInput!) {
					issueLabelCreate(input: $input, replaceTeamLabels: true) {
						issueLabel { id name isGroup parent { id name } }
					}
				}`,
				{ input: { ...input, isGroup: input.isGroup ?? false } }
			);
			return data.issueLabelCreate.issueLabel;
		} catch (err) {
			const labels = await this.listPoolLabels();
			const found = pickExistingPoolLabel(labels, input.name, input.parentId);
			if (found && !found.isGroup) return found;
			throw err;
		}
	}

	async bootstrapTypeLabels(): Promise<TypeLabels> {
		if (this.labelCache) return this.labelCache;
		const labels = await this.listPoolLabels();
		const typeGroup = pickTypeGroup(labels);
		const result = {} as TypeLabels;
		for (const pool of Object.values(POOLS)) {
			let existing = pickExistingPoolLabel(labels, pool.labelName, typeGroup?.id);
			if (existing?.isGroup) existing = undefined;
			if (existing) {
				result[pool.id] = { id: existing.id, name: existing.name };
				continue;
			}

			const namedGroup = labels.find(
				(label) => label.isGroup && label.name.trim().toLowerCase() === pool.labelName.toLowerCase()
			);
			if (namedGroup) {
				const children = await this.labelChildren(namedGroup.id);
				namedGroup.children = children;
				const child = children.find((node) => !node.isGroup);
				if (child) {
					result[pool.id] = { id: child.id, name: child.name };
					continue;
				}
			}
			if (namedGroup && (!namedGroup.children || namedGroup.children.length === 0)) {
				const ungrouped = await this.ungroupLabel(namedGroup.id);
				if (!ungrouped.isGroup) {
					result[pool.id] = { id: ungrouped.id, name: ungrouped.name };
					continue;
				}
			}

			const created = await this.createLabel({
				name: pool.labelName,
				parentId: typeGroup?.isGroup ? typeGroup.id : undefined,
				isGroup: false
			});
			if (created.isGroup) {
				const ungrouped = await this.ungroupLabel(created.id);
				result[pool.id] = { id: ungrouped.id, name: ungrouped.name };
			} else {
				result[pool.id] = { id: created.id, name: created.name };
			}
			labels.push({ ...result[pool.id], isGroup: false, parent: null, children: [] });
		}
		this.labelCache = result;
		return result;
	}

	async listProjects(teamId: string) {
		const data = await this.gql<{
			projects: { nodes: { id: string; name: string; description: string | null }[] };
		}>(
			`query ($teamId: ID!) {
				projects(filter: { accessibleTeams: { id: { eq: $teamId } } }, first: 100) {
					nodes { id name description }
				}
			}`,
			{ teamId }
		);
		return data.projects.nodes;
	}

	async getProject(id: string) {
		const data = await this.gql<{
			project: { id: string; name: string; description: string | null } | null;
		}>(`query ($id: String!) { project(id: $id) { id name description } }`, { id });
		if (!data.project) throw error(404, '项目不存在');
		return data.project;
	}

	async createProject(teamId: string, name: string, description?: string) {
		const data = await this.gql<{
			projectCreate: { project: { id: string; name: string } };
		}>(
			`mutation ($input: ProjectCreateInput!) {
				projectCreate(input: $input) { project { id name } }
			}`,
			{ input: { name, description, teamIds: [teamId] } }
		);
		return data.projectCreate.project;
	}

	async poolCounts(projectId: string, labels: TypeLabels) {
		const counts = {} as Record<Pool, number>;
		for (const pool of Object.values(POOLS)) {
			const data = await this.gql<{ issues: { nodes: { id: string }[] } }>(
				`query ($projectId: ID!, $labelId: ID!) {
					issues(filter: {
						project: { id: { eq: $projectId } }
						labels: { id: { eq: $labelId } }
					}, first: 250) { nodes { id } }
				}`,
				{ projectId, labelId: labels[pool.id].id }
			);
			counts[pool.id] = data.issues.nodes.length;
		}
		return counts;
	}

	async listIssues(
		projectId: string,
		labelId: string,
		filters: { q?: string; assigneeId?: string; stateId?: string; priority?: number }
	) {
		const filter: Record<string, unknown> = {
			project: { id: { eq: projectId } },
			labels: { id: { eq: labelId } }
		};
		if (filters.q) filter.title = { containsIgnoreCase: filters.q };
		if (filters.assigneeId) filter.assignee = { id: { eq: filters.assigneeId } };
		if (filters.stateId) filter.state = { id: { eq: filters.stateId } };
		if (filters.priority !== undefined && filters.priority !== null && !Number.isNaN(filters.priority)) {
			filter.priority = { eq: filters.priority };
		}
		const data = await this.gql<{ issues: { nodes: LinearIssue[] } }>(
			`query ($filter: IssueFilter!) {
				issues(filter: $filter, first: 100) {
					nodes {
						id identifier title description priority url
						state { id name type position }
						assignee { id name email avatarUrl }
						labels { nodes { id name parent { id name } } }
						project { id name }
					}
				}
			}`,
			{ filter }
		);
		return data.issues.nodes;
	}

	async getIssue(id: string) {
		const data = await this.gql<{ issue: LinearIssue | null }>(
			`query ($id: String!) {
				issue(id: $id) {
					id identifier title description priority url
					state { id name type position }
					assignee { id name email avatarUrl }
					labels { nodes { id name parent { id name } } }
					project { id name }
				}
			}`,
			{ id }
		);
		if (!data.issue) throw error(404, '条目不存在');
		return data.issue;
	}

	async createIssue(
		fields: IssueCreateFields,
		opts: { teamId: string; projectId: string; typeLabelId: string; stateId?: string }
	) {
		const input = buildIssueCreateInput(fields, opts);
		const data = await this.gql<{
			issueCreate: { issue: { id: string; identifier: string } };
		}>(
			`mutation ($input: IssueCreateInput!) {
				issueCreate(input: $input) { issue { id identifier } }
			}`,
			{ input }
		);
		return data.issueCreate.issue;
	}

	async updateIssue(
		id: string,
		patch: {
			title?: string;
			description?: string;
			stateId?: string;
			assigneeId?: string | null;
			priority?: number;
			labelIds?: string[];
		}
	) {
		await this.gql(
			`mutation ($id: String!, $input: IssueUpdateInput!) {
				issueUpdate(id: $id, input: $input) { success }
			}`,
			{ id, input: patch }
		);
	}

	async changeType(issue: LinearIssue, typeLabels: TypeLabels, next: Pool) {
		const typeIds = Object.values(typeLabels).map((l) => l.id);
		const current = issue.labels.nodes.map((l) => l.id);
		const labelIds = exclusiveTypeLabelIds(current, typeIds, typeLabels[next].id);
		await this.updateIssue(issue.id, { labelIds });
	}

	async comments(issueId: string) {
		const data = await this.gql<{
			issue: {
				comments: {
					nodes: { id: string; body: string; createdAt: string; user: { id: string; name: string } | null }[];
				};
			};
		}>(
			`query ($id: String!) {
				issue(id: $id) {
					comments { nodes { id body createdAt user { id name } } }
				}
			}`,
			{ id: issueId }
		);
		return data.issue.comments.nodes;
	}

	async addComment(issueId: string, body: string) {
		await this.gql(
			`mutation ($input: CommentCreateInput!) {
				commentCreate(input: $input) { success }
			}`,
			{ input: { issueId, body } }
		);
	}

	async relations(issueId: string) {
		const data = await this.gql<{
			issue: {
				relations: {
					nodes: {
						id: string;
						type: string;
						relatedIssue: LinearIssue;
					}[];
				};
				inverseRelations: {
					nodes: {
						id: string;
						type: string;
						issue: LinearIssue;
					}[];
				};
			};
		}>(
			`query ($id: String!) {
				issue(id: $id) {
					relations {
						nodes {
							id type
							relatedIssue {
								id identifier title description priority url
								state { id name type position }
								assignee { id name email avatarUrl }
								labels { nodes { id name parent { id name } } }
								project { id name }
							}
						}
					}
					inverseRelations {
						nodes {
							id type
							issue {
								id identifier title description priority url
								state { id name type position }
								assignee { id name email avatarUrl }
								labels { nodes { id name parent { id name } } }
								project { id name }
							}
						}
					}
				}
			}`,
			{ id: issueId }
		);
		const outgoing = data.issue.relations.nodes.map((rel) => ({
			id: rel.id,
			type: rel.type,
			issue: rel.relatedIssue
		}));
		const incoming = data.issue.inverseRelations.nodes.map((rel) => ({
			id: rel.id,
			type: rel.type === 'blocks' ? 'blocked' : rel.type,
			issue: rel.issue
		}));
		return [...outgoing, ...incoming];
	}

	async createRelation(issueId: string, relatedIssueId: string, type: 'related' | 'blocks') {
		await this.gql(
			`mutation ($input: IssueRelationCreateInput!) {
				issueRelationCreate(input: $input) { success }
			}`,
			{ input: { issueId, relatedIssueId, type } }
		);
	}

	async deleteRelation(id: string) {
		await this.gql(
			`mutation ($id: String!) { issueRelationDelete(id: $id) { success } }`,
			{ id }
		);
	}

	async findIssueByIdentifier(identifier: string) {
		const data = await this.gql<{ issue: { id: string } | null }>(
			`query ($id: String!) { issue(id: $id) { id } }`,
			{ id: identifier.trim() }
		);
		return data.issue;
	}

	async listDocuments(projectId: string) {
		const data = await this.gql<{
			project: { documents: { nodes: { id: string; title: string; updatedAt: string }[] } };
		}>(
			`query ($id: String!) {
				project(id: $id) { documents { nodes { id title updatedAt } } }
			}`,
			{ id: projectId }
		);
		return data.project.documents.nodes;
	}

	async getDocument(id: string) {
		const data = await this.gql<{
			document: { id: string; title: string; content: string | null; updatedAt: string } | null;
		}>(`query ($id: String!) { document(id: $id) { id title content updatedAt } }`, { id });
		if (!data.document) throw error(404, '文档不存在');
		return data.document;
	}

	async createDocument(projectId: string, title: string, content: string) {
		const data = await this.gql<{
			documentCreate: { document: { id: string } };
		}>(
			`mutation ($input: DocumentCreateInput!) {
				documentCreate(input: $input) { document { id } }
			}`,
			{ input: { projectId, title, content } }
		);
		return data.documentCreate.document;
	}

	async updateDocument(id: string, title: string, content: string) {
		await this.gql(
			`mutation ($id: String!, $input: DocumentUpdateInput!) {
				documentUpdate(id: $id, input: $input) { success }
			}`,
			{ id, input: { title, content } }
		);
	}
}

export function failLinear(err: unknown): never {
	if (err instanceof LinearHttpError && err.status === 429) {
		error(429, err.message);
	}
	if (err instanceof LinearHttpError && err.status === 401) {
		error(401, err.message);
	}
	throw err;
}

export function issueLabelIds(issue: LinearIssue): string[] {
	return issue.labels.nodes.map((l) => l.id);
}

export function issuePool(issue: LinearIssue, labels: TypeLabels): Pool | null {
	for (const [pool, label] of Object.entries(labels) as [Pool, { id: string }][]) {
		if (issue.labels.nodes.some((l) => l.id === label.id)) return pool;
	}
	return null;
}

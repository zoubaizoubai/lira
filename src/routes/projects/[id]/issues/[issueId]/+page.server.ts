import { fail, redirect } from '@sveltejs/kit';
import { POOLS, filterRelatedByTypeLabel, type Pool } from '$lib/catalog';
import { issuePool } from '$lib/server/linear';
import { readyWorkspace } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const ws = await readyWorkspace(event);
	const issue = await ws.client.getIssue(event.params.issueId);
	const pool = issuePool(issue, ws.labels);
	const [comments, relations] = await Promise.all([
		ws.client.comments(issue.id),
		ws.client.relations(issue.id)
	]);
	const relatedPool = pool ? POOLS[pool].relatedPool : null;
	const relatedIssues = relations.map((rel) => ({
		id: rel.id,
		type: rel.type,
		issue: {
			id: rel.issue.id,
			identifier: rel.issue.identifier,
			title: rel.issue.title,
			labelIds: rel.issue.labels.nodes.map((l) => l.id)
		}
	}));
	const filtered = relatedPool
		? filterRelatedByTypeLabel(
				relatedIssues.map((r) => r.issue),
				ws.labels[relatedPool].id
			)
		: relatedIssues.map((r) => r.issue);
	return {
		issue,
		pool,
		comments,
		relations: relatedIssues.filter((rel) => filtered.some((i) => i.id === rel.issue.id)),
		allRelations: relatedIssues,
		relatedHeading: pool ? POOLS[pool].relatedHeading : '关联'
	};
};

export const actions: Actions = {
	save: async (event) => {
		const form = await event.request.formData();
		const title = String(form.get('title') ?? '').trim();
		if (!title) return fail(400, { error: '标题必填' });
		const ws = await readyWorkspace(event);
		const assignee = String(form.get('assigneeId') ?? '');
		await ws.client.updateIssue(event.params.issueId, {
			title,
			description: String(form.get('description') ?? ''),
			stateId: String(form.get('stateId') ?? '') || undefined,
			assigneeId: assignee ? assignee : null,
			priority: Number(form.get('priority') ?? 0)
		});
		return { ok: true };
	},
	type: async (event) => {
		const next = String(formType(await event.request.formData())) as Pool;
		if (!POOLS[next]) return fail(400, { error: '无效类型' });
		const ws = await readyWorkspace(event);
		const issue = await ws.client.getIssue(event.params.issueId);
		await ws.client.changeType(issue, ws.labels, next);
		const path = POOLS[next].path;
		throw redirect(303, `/projects/${event.params.id}/${path}`);
	},
	comment: async (event) => {
		const body = String((await event.request.formData()).get('body') ?? '').trim();
		if (!body) return fail(400, { error: '评论不能为空' });
		const ws = await readyWorkspace(event);
		await ws.client.addComment(event.params.issueId, body);
		return { ok: true };
	},
	relate: async (event) => {
		const form = await event.request.formData();
		const identifier = String(form.get('identifier') ?? '').trim();
		const type = String(form.get('type') ?? 'related') === 'blocks' ? 'blocks' : 'related';
		if (!identifier) return fail(400, { error: '填写编号，例如 ENG-12' });
		const ws = await readyWorkspace(event);
		const found = await ws.client.findIssueByIdentifier(identifier);
		if (!found) return fail(400, { error: '找不到这条' });
		await ws.client.createRelation(event.params.issueId, found.id, type);
		return { ok: true };
	},
	unrelate: async (event) => {
		const id = String((await event.request.formData()).get('relationId') ?? '');
		if (!id) return fail(400, { error: '缺少关联' });
		const ws = await readyWorkspace(event);
		await ws.client.deleteRelation(id);
		return { ok: true };
	}
};

function formType(form: FormData) {
	return form.get('pool');
}

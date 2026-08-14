import { error, fail, redirect } from '@sveltejs/kit';
import { POOLS, defaultStateId, poolFromPath, visibleStates } from '$lib/catalog';
import { readyWorkspace } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const pool = poolFromPath(event.params.pool);
	if (!pool) error(404, '没有这个池');
	const ws = await readyWorkspace(event);
	const q = event.url.searchParams.get('q') ?? '';
	const assigneeId = event.url.searchParams.get('assignee') ?? '';
	const stateId = event.url.searchParams.get('state') ?? '';
	const priorityRaw = event.url.searchParams.get('priority');
	const priority = priorityRaw === null || priorityRaw === '' ? undefined : Number(priorityRaw);
	const view = event.url.searchParams.get('view') === 'list' ? 'list' : 'board';
	const issues = await ws.client.listIssues(event.params.id, ws.labels[pool].id, {
		q: q || undefined,
		assigneeId: assigneeId || undefined,
		stateId: stateId || undefined,
		priority
	});
	return {
		pool: POOLS[pool],
		issues,
		view,
		filters: { q, assigneeId, stateId, priority: priorityRaw ?? '' },
		columns: visibleStates(pool, ws.states)
	};
};

export const actions: Actions = {
	create: async (event) => {
		const pool = poolFromPath(event.params.pool);
		if (!pool) return fail(404, { error: '没有这个池' });
		const form = await event.request.formData();
		const title = String(form.get('title') ?? '').trim();
		if (!title) return fail(400, { error: '标题必填' });
		const ws = await readyWorkspace(event);
		const created = await ws.client.createIssue(
			{
				title,
				description: String(form.get('description') ?? ''),
				assigneeId: String(form.get('assigneeId') ?? '') || null,
				priority: Number(form.get('priority') ?? 0)
			},
			{
				teamId: ws.team.id,
				projectId: event.params.id,
				typeLabelId: ws.labels[pool].id,
				stateId: defaultStateId(pool, ws.states)
			}
		);
		throw redirect(303, `/projects/${event.params.id}/issues/${created.id}`);
	},
	move: async (event) => {
		const form = await event.request.formData();
		const issueId = String(form.get('issueId') ?? '');
		const stateId = String(form.get('stateId') ?? '');
		if (!issueId || !stateId) return fail(400, { error: '缺少状态' });
		const ws = await readyWorkspace(event);
		await ws.client.updateIssue(issueId, { stateId });
		return { ok: true };
	}
};

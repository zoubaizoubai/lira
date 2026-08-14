import { fail, redirect } from '@sveltejs/kit';
import { LinearHttpError } from '$lib/server/linear';
import { readyTeam, readyWorkspace } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	try {
		const ws = await readyTeam(event);
		const projects = await ws.client.listProjects(ws.team.id);
		return { projects, team: ws.team };
	} catch (err) {
		if (err instanceof LinearHttpError && err.status === 429) {
			return { projects: [], team: null, rateLimited: true };
		}
		throw err;
	}
};

export const actions: Actions = {
	create: async (event) => {
		if (!event.locals.session) throw redirect(303, '/');
		const form = await event.request.formData();
		const name = String(form.get('name') ?? '').trim();
		if (!name) return fail(400, { error: '项目名必填' });
		const ws = await readyWorkspace(event);
		const project = await ws.client.createProject(
			ws.team.id,
			name,
			String(form.get('description') ?? '')
		);
		return { id: project.id };
	}
};

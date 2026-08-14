import { fail, redirect } from '@sveltejs/kit';
import { readyWorkspace } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const ws = await readyWorkspace(event);
	const documents = await ws.client.listDocuments(event.params.id);
	return { documents };
};

export const actions: Actions = {
	create: async (event) => {
		const form = await event.request.formData();
		const title = String(form.get('title') ?? '').trim();
		if (!title) return fail(400, { error: '标题必填' });
		const ws = await readyWorkspace(event);
		const doc = await ws.client.createDocument(
			event.params.id,
			title,
			String(form.get('content') ?? '')
		);
		throw redirect(303, `/projects/${event.params.id}/docs/${doc.id}`);
	}
};

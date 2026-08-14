import { fail } from '@sveltejs/kit';
import { readyWorkspace } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const ws = await readyWorkspace(event);
	const document = await ws.client.getDocument(event.params.docId);
	return { document };
};

export const actions: Actions = {
	save: async (event) => {
		const form = await event.request.formData();
		const title = String(form.get('title') ?? '').trim();
		if (!title) return fail(400, { error: '标题必填' });
		const ws = await readyWorkspace(event);
		await ws.client.updateDocument(event.params.docId, title, String(form.get('content') ?? ''));
		return { ok: true };
	}
};

import { redirect, type Handle } from '@sveltejs/kit';
import { readSession } from '$lib/server/session';

const PUBLIC = new Set(['/', '/login', '/taste', '/auth/linear/start', '/auth/linear/callback']);

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.session = await readSession(event.cookies);

	const path = event.url.pathname;
	const isPublic = PUBLIC.has(path);
	const isApi = path.startsWith('/api/');

	if (!event.locals.session && !isPublic) {
		if (isApi) {
			return new Response(JSON.stringify({ error: 'unauthorized' }), {
				status: 401,
				headers: { 'content-type': 'application/json' }
			});
		}
		throw redirect(303, '/');
	}

	return resolve(event);
};

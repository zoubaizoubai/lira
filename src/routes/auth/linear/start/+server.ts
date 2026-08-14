import { redirect } from '@sveltejs/kit';
import { authorizeUrl, createPkce } from '$lib/server/oauth';
import { oauthConfigured } from '$lib/server/env';
import { randomBase64Url } from '$lib/server/bytes';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ cookies }) => {
	if (!oauthConfigured()) {
		throw redirect(303, '/login?error=config');
	}
	const state = randomBase64Url(16);
	const { verifier } = createPkce();
	cookies.set('lira_oauth_state', state, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 600
	});
	cookies.set('lira_oauth_verifier', verifier, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 600
	});
	throw redirect(302, await authorizeUrl(state, verifier));
};

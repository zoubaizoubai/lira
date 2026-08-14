import { redirect } from '@sveltejs/kit';
import { exchangeCode, oauthErrorMessage } from '$lib/server/oauth';
import { LinearClient } from '$lib/server/linear';
import { writeSession } from '$lib/server/session';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, cookies }) => {
	const denied = oauthErrorMessage(url);
	if (denied) throw redirect(303, `/login?error=${encodeURIComponent(denied)}`);

	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const expected = cookies.get('lira_oauth_state');
	const verifier = cookies.get('lira_oauth_verifier');
	cookies.delete('lira_oauth_state', { path: '/' });
	cookies.delete('lira_oauth_verifier', { path: '/' });

	if (!code || !state || !expected || state !== expected || !verifier) {
		throw redirect(303, `/login?error=${encodeURIComponent('授权状态无效，请重试。')}`);
	}

	try {
		const tokens = await exchangeCode(code, verifier);
		const client = new LinearClient(tokens, async () => {});
		const user = await client.viewer();
		await writeSession(cookies, { ...tokens, user });
		throw redirect(303, '/');
	} catch (err) {
		if (err && typeof err === 'object' && 'status' in err && (err as { status: number }).status === 303) {
			throw err;
		}
		const message = err instanceof Error ? err.message : '换取 Linear token 失败';
		throw redirect(303, `/login?error=${encodeURIComponent(message)}`);
	}
};

import { redirect } from '@sveltejs/kit';
import { oauthConfigured } from '$lib/server/env';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.session) throw redirect(303, '/');
	const error = url.searchParams.get('error');
	return {
		configured: oauthConfigured(),
		error: error === 'config' ? '还没配置 LINEAR_CLIENT_ID / LINEAR_CLIENT_SECRET / SESSION_SECRET。看仓库根目录 .env.example。' : error
	};
};

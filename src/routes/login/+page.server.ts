import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const next = url.searchParams.toString();
	throw redirect(303, next ? `/?${next}` : '/');
};

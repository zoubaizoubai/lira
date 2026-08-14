import { POOLS, type Pool } from '$lib/catalog';
import { readyWorkspace } from '$lib/server/workspace';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const ws = await readyWorkspace(event);
	const counts = await ws.client.poolCounts(event.params.id, ws.labels);
	const docs = await ws.client.listDocuments(event.params.id);
	return {
		counts,
		docCount: docs.length,
		pools: Object.values(POOLS).map((pool) => ({
			...pool,
			count: counts[pool.id as Pool]
		}))
	};
};

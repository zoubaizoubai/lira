import { readyWorkspace } from '$lib/server/workspace';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
	const ws = await readyWorkspace(event);
	const project = await ws.client.getProject(event.params.id);
	return {
		project,
		team: ws.team,
		states: ws.states,
		members: ws.members,
		labels: ws.labels
	};
};

import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import { LinearClient, LinearHttpError, type TypeLabels } from './linear';
import { clearSession, writeSession, type Session } from './session';

export async function linearFromEvent(event: RequestEvent): Promise<{
	client: LinearClient;
	session: Session;
}> {
	const session = event.locals.session;
	if (!session) throw new Error('unauthenticated');
	const client = new LinearClient(
		{
			accessToken: session.accessToken,
			refreshToken: session.refreshToken,
			expiresAt: session.expiresAt
		},
		async (tokens) => {
			const next = { ...session, ...tokens };
			event.locals.session = next;
			await writeSession(event.cookies, next);
		}
	);
	return { client, session };
}

function remapLinearError(event: RequestEvent, err: unknown): never {
	if (err instanceof LinearHttpError && err.status === 401) {
		clearSession(event.cookies);
		event.locals.session = null;
		throw redirect(303, '/login');
	}
	if (err instanceof LinearHttpError && err.status === 429) {
		error(429, err.message);
	}
	throw err;
}

export async function readyTeam(event: RequestEvent) {
	try {
		const { client } = await linearFromEvent(event);
		const team = await client.resolveTeam();
		return { client, team };
	} catch (err) {
		remapLinearError(event, err);
	}
}

export async function readyWorkspace(event: RequestEvent) {
	try {
		const { client, team } = await readyTeam(event);
		const [labels, context] = await Promise.all([
			client.bootstrapTypeLabels(),
			client.teamContext(team.id)
		]);
		return { client, team, labels, states: context.states, members: context.members };
	} catch (err) {
		remapLinearError(event, err);
	}
}

export function typeLabelMap(labels: TypeLabels): Record<string, string> {
	return Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, v.id]));
}

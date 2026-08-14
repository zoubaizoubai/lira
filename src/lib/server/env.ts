import { env } from '$env/dynamic/private';

export function linearClientId(): string {
	return env.LINEAR_CLIENT_ID ?? '';
}

export function linearClientSecret(): string {
	return env.LINEAR_CLIENT_SECRET ?? '';
}

export function linearRedirectUri(): string {
	return env.LINEAR_REDIRECT_URI ?? 'http://localhost:5173/auth/linear/callback';
}

export function linearTeamId(): string {
	return env.LINEAR_TEAM_ID ?? '';
}

export function sessionSecret(): string {
	return env.SESSION_SECRET ?? '';
}

export function oauthConfigured(): boolean {
	return Boolean(linearClientId() && linearClientSecret() && sessionSecret());
}

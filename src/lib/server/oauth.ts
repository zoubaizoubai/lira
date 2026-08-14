import { linearClientId, linearClientSecret, linearRedirectUri } from './env';
import { randomBase64Url, toBase64Url } from './bytes';

export type TokenSet = {
	accessToken: string;
	refreshToken: string | null;
	expiresAt: number;
};

export function createPkce(): { verifier: string; challenge: string } {
	const verifier = randomBase64Url(32);
	return { verifier, challenge: verifier };
}

export async function authorizeUrl(state: string, challenge: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(challenge));
	const s256 = toBase64Url(new Uint8Array(digest));
	const url = new URL('https://linear.app/oauth/authorize');
	url.searchParams.set('client_id', linearClientId());
	url.searchParams.set('redirect_uri', linearRedirectUri());
	url.searchParams.set('response_type', 'code');
	url.searchParams.set('scope', 'read,write');
	url.searchParams.set('state', state);
	url.searchParams.set('code_challenge', s256);
	url.searchParams.set('code_challenge_method', 'S256');
	url.searchParams.set('actor', 'user');
	url.searchParams.set('prompt', 'consent');
	return url.toString();
}

async function tokenRequest(body: URLSearchParams): Promise<TokenSet> {
	const res = await fetch('https://api.linear.app/oauth/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body
	});
	const json = (await res.json()) as {
		access_token?: string;
		refresh_token?: string;
		expires_in?: number;
		error?: string;
		error_description?: string;
	};
	if (!res.ok || !json.access_token) {
		throw new Error(json.error_description || json.error || `Linear token exchange failed (${res.status})`);
	}
	return {
		accessToken: json.access_token,
		refreshToken: json.refresh_token ?? null,
		expiresAt: Date.now() + (json.expires_in ?? 86400) * 1000
	};
}

export function exchangeCode(code: string, verifier: string): Promise<TokenSet> {
	const body = new URLSearchParams({
		grant_type: 'authorization_code',
		client_id: linearClientId(),
		client_secret: linearClientSecret(),
		redirect_uri: linearRedirectUri(),
		code,
		code_verifier: verifier
	});
	return tokenRequest(body);
}

export function refreshTokens(refreshToken: string): Promise<TokenSet> {
	const body = new URLSearchParams({
		grant_type: 'refresh_token',
		client_id: linearClientId(),
		client_secret: linearClientSecret(),
		refresh_token: refreshToken
	});
	return tokenRequest(body);
}

export function oauthErrorMessage(url: URL): string | null {
	const err = url.searchParams.get('error');
	if (!err) return null;
	if (err === 'access_denied') return '你取消了 Linear 授权。';
	return `Linear 授权失败（${err}）。`;
}

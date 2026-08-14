import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { fromBase64Url, toBase64Url } from './bytes';
import { sessionSecret } from './env';

export type SessionUser = {
	id: string;
	name: string;
	email: string | null;
	avatarUrl: string | null;
};

export type Session = {
	accessToken: string;
	refreshToken: string | null;
	expiresAt: number;
	user: SessionUser;
};

const COOKIE = 'lira_session';

function keyMaterial(secret: string): Promise<CryptoKey> {
	const raw = new TextEncoder().encode(secret.padEnd(32, '0').slice(0, 32));
	return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encryptSession(session: Session): Promise<string> {
	const secret = sessionSecret();
	if (!secret) throw new Error('SESSION_SECRET is not set');
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const key = await keyMaterial(secret);
	const encoded = new TextEncoder().encode(JSON.stringify(session));
	const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
	const packed = new Uint8Array(iv.byteLength + cipher.byteLength);
	packed.set(iv, 0);
	packed.set(new Uint8Array(cipher), iv.byteLength);
	return toBase64Url(packed);
}

export async function decryptSession(token: string): Promise<Session | null> {
	const secret = sessionSecret();
	if (!secret || !token) return null;
	try {
		const packed = fromBase64Url(token);
		const iv = packed.subarray(0, 12);
		const data = packed.subarray(12);
		const key = await keyMaterial(secret);
		const plain = await crypto.subtle.decrypt(
			{ name: 'AES-GCM', iv: iv.slice() },
			key,
			data.slice()
		);
		return JSON.parse(new TextDecoder().decode(plain)) as Session;
	} catch {
		return null;
	}
}

export async function readSession(cookies: Cookies): Promise<Session | null> {
	const raw = cookies.get(COOKIE);
	if (!raw) return null;
	return decryptSession(raw);
}

export async function writeSession(cookies: Cookies, session: Session): Promise<void> {
	cookies.set(COOKIE, await encryptSession(session), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: 60 * 60 * 24 * 30
	});
}

export function clearSession(cookies: Cookies): void {
	cookies.delete(COOKIE, { path: '/' });
}

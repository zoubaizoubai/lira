export function toBase64Url(bytes: Uint8Array): string {
	let bin = '';
	for (const byte of bytes) bin += String.fromCharCode(byte);
	return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

export function fromBase64Url(value: string): Uint8Array {
	const pad = value + '==='.slice((value.length + 3) % 4);
	const bin = atob(pad.replaceAll('-', '+').replaceAll('_', '/'));
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}

export function randomBase64Url(size: number): string {
	return toBase64Url(crypto.getRandomValues(new Uint8Array(size)));
}

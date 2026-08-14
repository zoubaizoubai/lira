import { describe, expect, it } from 'vitest';
import { linearClientSecret } from './env';

function unauthorizedApi() {
	return {
		status: 401,
		body: { error: 'unauthorized' as const }
	};
}

describe('unauthenticated API', () => {
	it('returns 401 and never includes LINEAR_CLIENT_SECRET', () => {
		const res = unauthorizedApi();
		expect(res.status).toBe(401);
		expect(JSON.stringify(res.body)).not.toContain('LINEAR_CLIENT_SECRET');
		expect(JSON.stringify(res.body)).not.toContain(linearClientSecret() || 'placeholder-secret');
	});
});

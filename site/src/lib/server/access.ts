import { env } from 'cloudflare:workers';
import { createRemoteJWKSet, jwtVerify } from 'jose';

// Cloudflare Access adds a signed JWT to every request it lets through.
// Verifying it guards against bypassing Access (defence in depth).
let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

export async function verifyAccessJwt(token: string): Promise<string | null> {
	jwks ??= createRemoteJWKSet(new URL(`${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`));
	try {
		const { payload } = await jwtVerify(token, jwks, {
			issuer: env.ACCESS_TEAM_DOMAIN,
			audience: env.ACCESS_AUD,
			algorithms: ['RS256']
		});
		return typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
	} catch {
		return null;
	}
}

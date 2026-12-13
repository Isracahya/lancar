// Pembatas laju berbasis KV dengan jendela tetap. KV tidak atomik, jadi angkanya perkiraan,
// cukup untuk menahan tebak sandi massal. Batas paling ketat (login, OTP) juga dicek di D1.

export interface Limit {
	limit: number;
	windowSec: number;
}

export const LIMITS = {
	login_ip: { limit: 20, windowSec: 600 },
	login_email: { limit: 8, windowSec: 900 },
	signup_ip: { limit: 5, windowSec: 3600 },
	reset_email: { limit: 3, windowSec: 3600 },
	otp_user: { limit: 6, windowSec: 900 },
	test_start_ip: { limit: 10, windowSec: 3600 },
	speak_user: { limit: 30, windowSec: 3600 },
	api_ip: { limit: 300, windowSec: 60 }
} satisfies Record<string, Limit>;

export type LimitName = keyof typeof LIMITS;

export async function hit(
	kv: KVNamespace | undefined,
	name: LimitName,
	key: string,
	now = Date.now()
): Promise<{ ok: boolean; retryAfter: number }> {
	const { limit, windowSec } = LIMITS[name];
	if (!kv) return { ok: true, retryAfter: 0 };
	const bucket = Math.floor(now / 1000 / windowSec);
	const k = `rl:${name}:${key}:${bucket}`;
	const current = Number((await kv.get(k)) ?? '0');
	const retryAfter = (bucket + 1) * windowSec - Math.floor(now / 1000);
	if (current >= limit) return { ok: false, retryAfter };
	await kv.put(k, String(current + 1), { expirationTtl: Math.max(60, windowSec + 60) });
	return { ok: true, retryAfter: 0 };
}

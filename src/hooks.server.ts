import { redirect } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { readSession } from '#lib/server/auth';
import { hit } from '#lib/server/ratelimit';
import { maybeEnv } from '#lib/server/env';

const PROTECTED = ['/belajar', '/akun', '/admin'];

const SECURITY_HEADERS: Record<string, string> = {
	'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'microphone=(self), camera=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Resource-Policy': 'same-origin'
};

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	event.locals.sessionHash = null;
	event.locals.ip = event.request.headers.get('cf-connecting-ip') ?? event.getClientAddress?.() ?? '0.0.0.0';

	const e = maybeEnv();
	const path = event.url.pathname;

	// Penjaga CSRF tambahan (SvelteKit juga mengecek di produksi): permintaan yang mengubah data
	// harus datang dari situs ini sendiri.
	if (!['GET', 'HEAD', 'OPTIONS'].includes(event.request.method)) {
		const origin = event.request.headers.get('origin');
		if (origin !== event.url.origin) {
			return new Response('Permintaan ditolak.', { status: 403 });
		}
	}

	if (e?.KV && path.startsWith('/api/')) {
		const r = await hit(e.KV, 'api_ip', event.locals.ip);
		if (!r.ok) {
			return new Response(JSON.stringify({ message: 'Terlalu banyak permintaan. Tunggu sebentar.' }), {
				status: 429,
				headers: { 'Content-Type': 'application/json', 'Retry-After': String(r.retryAfter) }
			});
		}
	}

	if (import.meta.env.DEV && e?.DB) {
		const { ensureDevSchema } = await import('#lib/server/devdb');
		await ensureDevSchema(e.DB);
	}

	if (e?.DB && e.SESSION_PEPPER) {
		const s = await readSession(e, event.cookies);
		if (s) {
			event.locals.user = s.user;
			event.locals.sessionHash = s.idHash;
		}
	}

	if (PROTECTED.some((p) => path === p || path.startsWith(p + '/')) && !event.locals.user) {
		redirect(303, `/masuk?lanjut=${encodeURIComponent(path)}`);
	}
	if (path.startsWith('/admin') && event.locals.user?.role !== 'admin' && event.locals.user?.role !== 'reviewer') {
		redirect(303, '/belajar');
	}

	const response = await resolve(event);
	for (const [k, v] of Object.entries(SECURITY_HEADERS)) response.headers.set(k, v);
	if (event.locals.user || PROTECTED.some((p) => path.startsWith(p))) {
		response.headers.set('Cache-Control', 'private, no-store');
	}
	return response;
};

export const handleError: HandleServerError = (input) => {
	if (input.kind === 'unknown') {
		console.error(input.error);
		return { message: 'Ada yang salah di server. Coba lagi sebentar.' };
	}
	if (input.kind === 'framework' && input.error.status === 404) return { message: 'Halaman tidak ditemukan.' };
};

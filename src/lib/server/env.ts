import { error } from '@sveltejs/kit';
import { env as cfEnv } from 'cloudflare:workers';

export type Env = App.Platform['env'];

/** Binding dan secret Cloudflare. Argumen platform diabaikan; dipertahankan supaya pemanggil tetap sederhana. */
export function env(_platform?: unknown): Env {
	const e = cfEnv as unknown as Env;
	if (!e?.DB) {
		throw error(503, 'Layanan sedang tidak tersedia. Coba lagi sebentar.');
	}
	if (!e.SESSION_PEPPER || e.SESSION_PEPPER.length < 32) {
		throw error(500, 'Konfigurasi server belum lengkap.');
	}
	return e;
}

/** Versi tanpa lempar error, untuk hooks dan halaman publik. */
export function maybeEnv(): Env | null {
	const e = cfEnv as unknown as Env;
	return e?.DB ? e : null;
}

export const isProd = (e: Env) => e.APP_URL.startsWith('https://') && !e.APP_URL.includes('staging');

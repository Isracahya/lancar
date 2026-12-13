import type { Cookies } from '@sveltejs/kit';
import { ANON_COOKIE } from './auth';
import { anonHash, finalizeForUser, type AttemptRow } from './placement';

type Env = App.Platform['env'];

/** Setelah daftar/masuk: pindahkan tes level yang dikerjakan tanpa akun ke akun ini. Mengembalikan id tes bila ada. */
export async function claimAnonPlacement(e: Env, cookies: Cookies, user: { id: string; name: string }): Promise<string | null> {
	const h = await anonHash(e, cookies.get(ANON_COOKIE) ?? null);
	if (!h) return null;
	const a = await e.DB.prepare(
		`SELECT * FROM test_attempts WHERE kind='placement' AND anon_hash = ? AND user_id IS NULL ORDER BY started_at DESC LIMIT 1`
	).bind(h).first<AttemptRow>();
	if (!a) return null;
	if (a.status === 'finished') {
		await finalizeForUser(e, a, user);
		cookies.delete(ANON_COOKIE, { path: '/' });
		return a.id;
	}
	await e.DB.prepare('UPDATE test_attempts SET user_id = ?, anon_hash = NULL WHERE id = ?').bind(user.id, a.id).run();
	return null;
}

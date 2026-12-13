import { newId } from './crypto';

export async function audit(
	db: D1Database,
	action: string,
	opts: { actor?: string | null; target?: string | null; ip?: string; meta?: unknown } = {}
) {
	await db
		.prepare('INSERT INTO audit_logs (id, actor_id, action, target, ip, meta, created_at) VALUES (?,?,?,?,?,?,?)')
		.bind(newId(), opts.actor ?? null, action, opts.target ?? null, opts.ip ?? null,
			opts.meta === undefined ? null : JSON.stringify(opts.meta), Date.now())
		.run();
}

export async function track(db: D1Database, name: string, opts: { user?: string | null; anon?: string | null; props?: unknown } = {}) {
	await db
		.prepare('INSERT INTO analytics_events (id, name, user_id, anon_id, props, created_at) VALUES (?,?,?,?,?,?)')
		.bind(newId(), name, opts.user ?? null, opts.anon ?? null, opts.props === undefined ? null : JSON.stringify(opts.props), Date.now())
		.run();
}

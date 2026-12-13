// Hanya untuk pengembangan lokal: jalankan migrasi ke D1 simulasi saat pertama kali dipakai.
// Di build produksi `import.meta.env.DEV` bernilai false sehingga kode ini tidak ikut terpasang.
const files = import.meta.glob('/migrations/*.sql', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

let done: Promise<void> | null = null;

export function ensureDevSchema(db: D1Database): Promise<void> {
	done ??= (async () => {
		await db.prepare('CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TEXT)').run();
		const applied = new Set((await db.prepare('SELECT name FROM d1_migrations').all<{ name: string }>()).results.map((r) => r.name));
		for (const path of Object.keys(files).sort()) {
			const name = path.split('/').pop()!;
			if (applied.has(name)) continue;
			const statements = files[path]
				.replace(/--.*$/gm, '')
				.split(/;\s*$/m)
				.map((s) => s.trim())
				.filter(Boolean);
			await db.batch(statements.map((s) => db.prepare(s)));
			await db.prepare('INSERT INTO d1_migrations (name, applied_at) VALUES (?, datetime())').bind(name).run();
			console.log(`[dev] migrasi ${name} diterapkan`);
		}
	})();
	return done;
}

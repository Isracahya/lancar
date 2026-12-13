import { bindings, defineConfig } from 'cf/config';

// Satu Worker untuk dua lingkungan: `--mode staging` dan `--mode production`.
// D1, KV, dan R2 tanpa id akan dibuat otomatis oleh Cloudflare saat deploy pertama.
export default defineConfig((ctx) => {
	const prod = ctx.mode === 'production';
	const suffix = prod ? '' : '-staging';
	return {
		worker: {
			name: `lancar${suffix}`,
			compatibilityDate: '2026-11-01',
			compatibilityFlags: ['nodejs_compat'],
			observability: { enabled: true },
			env: {
				DB: bindings.d1({ name: `lancar-db${suffix}` }),
				KV: bindings.kv(),
				R2: bindings.r2({ name: `lancar-media${suffix}` }),
				APP_URL: bindings.text(prod ? 'https://lancar.isracahya.workers.dev' : 'https://lancar-staging.isracahya.workers.dev'),
				PROMO_ENDS: bindings.text('2027-01-31T23:59:59+07:00'),
				SESSION_PEPPER: bindings.secret(),
				RESEND_API_KEY: bindings.secret(),
				EMAIL_FROM: bindings.secret(),
				AZURE_SPEECH_KEY: bindings.secret(),
				AZURE_SPEECH_REGION: bindings.secret(),
				GEMINI_KEY_TEXT: bindings.secret(),
				GEMINI_KEY_VOICE: bindings.secret(),
				AI_GATEWAY_URL: bindings.secret(),
				MIDTRANS_SERVER_KEY: bindings.secret(),
				MIDTRANS_IS_PRODUCTION: bindings.text(prod ? 'true' : 'false'),
				ADMIN_EMAILS: bindings.secret()
			}
		}
	};
});

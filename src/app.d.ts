declare global {
	namespace App {
		interface Platform {
			env: {
				DB: D1Database;
				KV: KVNamespace;
				R2: R2Bucket;
				APP_URL: string;
				PROMO_ENDS: string;
				SESSION_PEPPER: string;
				RESEND_API_KEY?: string;
				EMAIL_FROM?: string;
				AZURE_SPEECH_KEY?: string;
				AZURE_SPEECH_REGION?: string;
				GEMINI_KEY_TEXT?: string;
				GEMINI_KEY_VOICE?: string;
				AI_GATEWAY_URL?: string;
				MIDTRANS_SERVER_KEY?: string;
				MIDTRANS_IS_PRODUCTION?: string;
				ADMIN_EMAILS?: string;
			};
			context: ExecutionContext;
			caches: CacheStorage & { default: Cache };
		}
		interface Locals {
			user: SessionUser | null;
			sessionHash: string | null;
			ip: string;
		}
		interface Error {
			message: string;
			
		}
	}

	interface SessionUser {
		id: string;
		email: string;
		name: string;
		level: number;
		role: 'learner' | 'reviewer' | 'admin';
		emailVerified: boolean;
	}
}

export {};

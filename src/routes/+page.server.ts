import { priceOf } from '#lib/pricing';
import { maybeEnv } from '#lib/server/env';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const ends = maybeEnv()?.PROMO_ENDS;
	const now = new Date();
	return {
		prices: { premium: priceOf('premium', now, ends), ai_exam: priceOf('ai_exam', now, ends), fast20: priceOf('fast20', now, ends) }
	};
};

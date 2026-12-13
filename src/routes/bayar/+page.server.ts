import { redirect } from '@sveltejs/kit';
import { PLANS, priceOf, type PlanId } from '#lib/pricing';
import { maybeEnv } from '#lib/server/env';
import type { PageServerLoad } from './$types';

// Checkout Midtrans dibangun di tahap 7. Untuk sekarang halaman ini menampilkan ringkasan paket saja.
export const load: PageServerLoad = ({ url, locals }) => {
	const id = url.searchParams.get('paket') as PlanId;
	if (!(id in PLANS)) redirect(303, '/harga');
	if (!locals.user) redirect(303, `/daftar?lanjut=${encodeURIComponent(`/bayar?paket=${id}`)}`);
	return { plan: PLANS[id], price: priceOf(id, new Date(), maybeEnv()?.PROMO_ENDS) };
};

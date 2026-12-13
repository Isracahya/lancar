// Harga dari model bisnis v3. Harga coret adalah harga normal yang benar-benar berlaku
// setelah promo pembukaan selesai, sesuai UU Perlindungan Konsumen.

export type PlanId = 'premium' | 'ai_exam' | 'fast20';

export interface Plan {
	id: PlanId;
	name: string;
	normal: number;
	promo: number | null;
	periodDays: number | null;
}

export const PLANS: Record<PlanId, Plan> = {
	premium: { id: 'premium', name: 'Premium', normal: 55900, promo: 39000, periodDays: 30 },
	ai_exam: { id: 'ai_exam', name: 'Ngobrol AI + Ujian', normal: 93900, promo: 74900, periodDays: 30 },
	fast20: { id: 'fast20', name: 'Top-up telepon cepat 20 menit', normal: 25900, promo: null, periodDays: null }
};

export const DEFAULT_PROMO_ENDS = '2027-01-31T23:59:59+07:00';

export function promoActive(now: Date, promoEnds = DEFAULT_PROMO_ENDS): boolean {
	return now.getTime() <= new Date(promoEnds).getTime();
}

export interface PriceView {
	price: number;
	strike: number | null;
	discountPct: number | null;
}

export function priceOf(id: PlanId, now: Date, promoEnds = DEFAULT_PROMO_ENDS): PriceView {
	const p = PLANS[id];
	if (p.promo !== null && promoActive(now, promoEnds)) {
		return { price: p.promo, strike: p.normal, discountPct: Math.round((1 - p.promo / p.normal) * 100) };
	}
	return { price: p.normal, strike: null, discountPct: null };
}

export function rupiah(n: number): string {
	return 'Rp' + n.toLocaleString('id-ID');
}

export const PROMO_END_LABEL = '31 Januari 2027';

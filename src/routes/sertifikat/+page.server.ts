import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const code = String((await request.formData()).get('code') ?? '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 14);
		redirect(303, `/sertifikat/${code || 'x'}`);
	}
};

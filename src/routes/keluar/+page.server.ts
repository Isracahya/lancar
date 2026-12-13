import { redirect } from '@sveltejs/kit';
import { env } from '#lib/server/env';
import { destroySession } from '#lib/server/auth';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
	default: async ({ platform, cookies, locals }) => {
		await destroySession(env(platform), cookies, locals.sessionHash);
		redirect(303, '/');
	}
};

import type { RequestHandler } from './$types';

const PAGES = ['/', '/tes-level', '/harga', '/bantuan', '/syarat', '/privasi', '/refund', '/sertifikat'];

export const GET: RequestHandler = ({ url }) => {
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `<url><loc>${url.origin}${p}</loc></url>`).join('\n')}
</urlset>`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } });
};

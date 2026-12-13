import { error } from '@sveltejs/kit';
import { isProd } from './env';

type Env = App.Platform['env'];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(title: string, bodyHtml: string) {
	return `<!doctype html><html lang="id"><body style="margin:0;background:#fbfbf8;font-family:Arial,sans-serif;color:#1b1d22">
<div style="max-width:520px;margin:0 auto;padding:28px 20px">
<p style="font-size:20px;font-weight:bold;color:#2140a8;margin:0 0 18px">Lancar</p>
<h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>${bodyHtml}
<p style="font-size:12px;color:#5c6170;margin-top:28px">Kamu menerima email ini karena ada aktivitas di akun Lancar dengan alamat ini. Kalau bukan kamu, abaikan saja email ini.</p>
</div></body></html>`;
}

export async function sendEmail(e: Env, to: string, subject: string, title: string, bodyHtml: string, text: string) {
	if (!e.RESEND_API_KEY) {
		if (isProd(e)) throw error(500, 'Email belum dikonfigurasi.');
		console.log(`[email dev] ke ${to}: ${subject}\n${text}`);
		return;
	}
	const res = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({ from: e.EMAIL_FROM ?? 'Lancar <onboarding@resend.dev>', to: [to], subject, html: layout(title, bodyHtml), text })
	});
	if (!res.ok) {
		console.error('email gagal', res.status);
		throw error(502, 'Email gagal dikirim. Coba lagi beberapa menit lagi.');
	}
}

export function codeEmail(code: string, purpose: string) {
	const html = `<p style="margin:0 0 14px">${esc(purpose)} Masukkan kode ini:</p>
<p style="font-size:30px;letter-spacing:6px;font-weight:bold;margin:0 0 14px">${esc(code)}</p>
<p style="margin:0;color:#5c6170">Kode berlaku 15 menit. Jangan berikan kode ini ke siapa pun, termasuk yang mengaku CS Lancar.</p>`;
	const text = `${purpose} Kode: ${code}. Berlaku 15 menit. Jangan berikan kode ini ke siapa pun.`;
	return { html, text };
}

export function linkEmail(url: string, lead: string, button: string) {
	const html = `<p style="margin:0 0 18px">${esc(lead)}</p>
<p><a href="${esc(url)}" style="display:inline-block;background:#2140a8;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">${esc(button)}</a></p>
<p style="font-size:13px;color:#5c6170">Tautan berlaku 1 jam dan hanya bisa dipakai sekali.</p>`;
	return { html, text: `${lead}\n${url}\nTautan berlaku 1 jam.` };
}

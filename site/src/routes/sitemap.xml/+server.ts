import { PUBLIC_PATHS, SITE_URL } from '#lib/site.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	const urls = PUBLIC_PATHS.map((path) => `<url><loc>${SITE_URL}${path}</loc></url>`).join('');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } }
	);
};

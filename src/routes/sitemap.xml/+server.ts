import { TITLES } from '#lib/titles.ts';
export const prerender = true;
export const GET = ({ url }: { url: URL }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...TITLES.map((t) => `/${t.id}`), '/legal', '/privacy'].map((p) => `<url><loc>${url.origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });

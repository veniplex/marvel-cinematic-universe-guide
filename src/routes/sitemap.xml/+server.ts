import { TITLES } from '#lib/titles.ts';
export const prerender = true;
/** The privacy page is left out on purpose */
const paths = ['/', '/chronological-order', '/release-order', ...TITLES.map((t) => `/${t.id}`)];
export const GET = ({ url }: { url: URL }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${url.origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });

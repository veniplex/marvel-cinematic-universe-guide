export const prerender = true;
/** Pages with personal data. Search engines may open the two legal pages, because only then do they read the "noindex" on them; the contact details are out of reach for them too. */
const text = (origin: string) => `# Everybody is welcome to the timeline, AI assistants included. A summary for them: ${origin}/llms.txt
# The legal pages hold personal data and are off limits.

User-agent: *
Allow: /
Disallow: /legal
Disallow: /privacy
Disallow: /operator

# Classic search engines may look at the legal pages only to see that they must not be listed (noindex)
User-agent: Googlebot
User-agent: Bingbot
User-agent: DuckDuckBot
User-agent: YandexBot
Allow: /
Disallow: /operator

Sitemap: ${origin}/sitemap.xml
`;
export const GET = ({ url }: { url: URL }) => new Response(text(url.origin), { headers: { 'content-type': 'text/plain; charset=utf-8' } });

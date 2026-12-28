export const prerender = true;
const text = (origin: string) => `# Everybody is welcome, AI assistants included. A summary for them: ${origin}/llms.txt

User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`;
export const GET = ({ url }: { url: URL }) => new Response(text(url.origin), { headers: { 'content-type': 'text/plain; charset=utf-8' } });

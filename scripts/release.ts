/** Says what is still missing before the site may go online: npm run release:check */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const e = process.env, todo: string[] = [];
for (const k of ['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'APP_ID']) if (!e[`PUBLIC_FIREBASE_${k}`]) todo.push(`PUBLIC_FIREBASE_${k} is missing, nobody could sign in`);
for (const k of ['NAME', 'ADDRESS', 'EMAIL']) if (!e[`PUBLIC_OPERATOR_${k}`]) todo.push(`PUBLIC_OPERATOR_${k} is missing in the legal notice and the privacy policy`);
if (!/^https:\/\//.test(e.SITE_URL ?? e.VERCEL_PROJECT_PRODUCTION_URL?.replace(/^/, 'https://') ?? '')) todo.push('SITE_URL is missing, sitemap and share images would have no address');
const icons = new Set(readdirSync('static/img/on')), name = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.webp';
for (const f of readdirSync('src/lib/data/details')) for (const w of Object.values(JSON.parse(readFileSync(`src/lib/data/details/${f}`, 'utf8')).where ?? {}) as { on: string[]; buy?: string[] }[]) for (const s of [...w.on, ...(w.buy ?? [])]) if (!icons.has(name(s))) todo.push(`no icon for ${s}`);
if (!existsSync('LICENSE')) todo.push('LICENSE is missing');
console.log(todo.length ? `Not ready yet:\n- ${[...new Set(todo)].join('\n- ')}` : 'Ready to go online.'); process.exitCode = todo.length ? 1 : 0;

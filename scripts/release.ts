/** Says what is still missing before the site may go online: npm run release:check */
import { existsSync } from 'node:fs';
const e = process.env, todo: string[] = [];
if (!/^https:\/\//.test(e.SITE_URL ?? e.VERCEL_PROJECT_PRODUCTION_URL?.replace(/^/, 'https://') ?? '')) todo.push('SITE_URL is missing, sitemap and share images would have no address');
if (!existsSync('LICENSE')) todo.push('LICENSE is missing');
console.log(todo.length ? `Not ready yet:\n- ${[...new Set(todo)].join('\n- ')}` : 'Ready to go online.'); process.exitCode = todo.length ? 1 : 0;

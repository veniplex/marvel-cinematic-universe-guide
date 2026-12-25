import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

/** Address of the live site, for share images and links */
const env = { ...loadEnv('', process.cwd(), ['PUBLIC_OPERATOR_', 'SITE_URL']), ...process.env };
const host = env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

/** Who runs the site, for the legal pages. Lines of the address are separated by commas. */
const operator = { name: env.PUBLIC_OPERATOR_NAME ?? '', address: (env.PUBLIC_OPERATOR_ADDRESS ?? '').split(',').map((l) => l.trim()).filter(Boolean), email: env.PUBLIC_OPERATOR_EMAIL ?? '' };
if (!operator.name || !operator.address.length || !operator.email) console.warn('Legal pages: PUBLIC_OPERATOR_NAME, _ADDRESS or _EMAIL is missing in .env, see .env.example');

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: { runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true) },
			adapter: adapter(),
			...(host ? { paths: { origin: host } } : {})
		})
	],
	define: { __BUILD_DAY__: JSON.stringify(new Date().toISOString().slice(0, 10)), __OPERATOR__: JSON.stringify(operator) },
	// Thousands of downloaded pictures and build output: watching them blocks the start
	server: { watch: { ignored: ['**/.cache/**', '**/.vercel/**'] } },
	test: { include: ['tests/**/*.test.ts'] }
});

import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

/** Address of the live site, for share images and links */
const env = { ...loadEnv('', process.cwd(), ['SITE_URL']), ...process.env };
const host = env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: { runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true) },
			// The Vercel output needs symbolic links, which Windows only allows administrators. Nothing is lost: Vercel builds on Linux.
			...(process.platform === 'win32' ? {} : { adapter: adapter() }),
			...(host ? { paths: { origin: host } } : {})
		})
	],
	define: { __BUILD_DAY__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
	// Thousands of downloaded pictures and build output: watching them blocks the start
	server: { watch: { ignored: ['**/.cache/**', '**/.vercel/**'] } },
	test: { include: ['tests/**/*.test.ts'] }
});

import { defineEnvVars } from '@sveltejs/kit/env';

/** Public Firebase web config. Everything works without it, only the sign-in is hidden. */
const optional = { public: true, static: true, schema: (v: string | undefined) => v ?? '' } as const;

export const variables = defineEnvVars({
	PUBLIC_FIREBASE_API_KEY: optional,
	PUBLIC_FIREBASE_AUTH_DOMAIN: optional,
	PUBLIC_FIREBASE_PROJECT_ID: optional,
	PUBLIC_FIREBASE_STORAGE_BUCKET: optional,
	PUBLIC_FIREBASE_MESSAGING_SENDER_ID: optional,
	PUBLIC_FIREBASE_APP_ID: optional
});

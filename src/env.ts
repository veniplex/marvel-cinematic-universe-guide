import { defineEnvVars } from '@sveltejs/kit/env';

/* Everything here is explained in .env.example */
const optional = { static: true, public: true, schema: (v: string | undefined) => v ?? '' } as const;
/** Read on the server at the moment of the request. Importing one of these into a page fails the build. */
const secret = { static: false, public: false, schema: (v: string | undefined) => v ?? '' } as const;

export const variables = defineEnvVars({
	PUBLIC_FIREBASE_API_KEY: optional,
	PUBLIC_FIREBASE_AUTH_DOMAIN: optional,
	PUBLIC_FIREBASE_PROJECT_ID: optional,
	PUBLIC_FIREBASE_STORAGE_BUCKET: optional,
	PUBLIC_FIREBASE_MESSAGING_SENDER_ID: optional,
	PUBLIC_FIREBASE_APP_ID: optional,
	PUBLIC_GOOGLE_SITE_VERIFICATION: optional,
	PUBLIC_BING_SITE_VERIFICATION: optional,
	OPERATOR_NAME: secret,
	OPERATOR_ADDRESS: secret,
	OPERATOR_EMAIL: secret
});

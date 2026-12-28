import { defineEnvVars } from '@sveltejs/kit/env';

/* Everything here is explained in .env.example */
const optional = { static: true, public: true, schema: (v: string | undefined) => v ?? '' } as const;

export const variables = defineEnvVars({
	PUBLIC_GOOGLE_SITE_VERIFICATION: optional,
	PUBLIC_BING_SITE_VERIFICATION: optional
});

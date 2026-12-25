import { OPERATOR_ADDRESS, OPERATOR_EMAIL, OPERATOR_NAME } from '$app/env/private';
import { dev } from '$app/env';
import { isVisitor, scramble } from '#lib/server/visitor.ts';

/**
 * Name and address of the operator. They are in no page, no script and no public file: the legal pages ask for them here,
 * once they run in a real browser. A plain GET, which is all that crawlers do, finds nothing.
 */
export const prerender = false;
const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow, noarchive, nosnippet' };

export const POST = ({ request }: { request: Request }) => {
	/* While developing, the preview may run in a browser that counts as a tool */
	if (!dev && !isVisitor(request.headers)) return new Response(null, { status: 403, headers });
	const address = OPERATOR_ADDRESS.split(',').map((l) => l.trim()).filter(Boolean);
	if (!OPERATOR_NAME || !address.length || !OPERATOR_EMAIL) return new Response(null, { status: 501, headers });
	return new Response(scramble(JSON.stringify([OPERATOR_NAME, address, OPERATOR_EMAIL])), { headers: { ...headers, 'content-type': 'text/plain' } });
};

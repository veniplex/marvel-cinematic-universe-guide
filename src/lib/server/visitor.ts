/** Names of crawlers, AI agents, download tools and browsers driven by scripts. Cubot is a phone brand, not a bot. */
const TOOL = /(?<!cu)bot\b|(?<!cu)bot[/_-]|crawl|spider|slurp|scrap|archiver|headless|phantom|puppeteer|playwright|selenium|webdriver|cypress|gpt|openai|claude|anthropic|perplexity|cohere|bytespider|meta-external|facebookexternal|google-|googleother|mediapartners|applebot|duckassist|you\.com|diffbot|firecrawl|jina|curl|wget|httpie|python|aiohttp|httpx|libwww|okhttp|go-http|java\/|ruby|perl|axios|node-fetch|undici|postman|insomnia|preview|validator/i;

/** Whether a request comes from a page of this site in an ordinary browser. Everybody else gets nothing. */
export function isVisitor(headers: Headers) {
	const agent = headers.get('user-agent') ?? '', origin = headers.get('origin'), site = headers.get('sec-fetch-site');
	if (!/^Mozilla\/5\.0/.test(agent) || TOOL.test(agent)) return false;
	try { if (!origin || new URL(origin).host !== headers.get('host')) return false; } catch { return false; }
	return (!site || site === 'same-origin') && headers.get('x-reader') === '1' && !!headers.get('accept-language');
}

/** Mixes a text with a random key, so that neither the answer nor a stored copy of it contains anything readable. Undone in Operator.svelte. */
export function scramble(text: string) {
	const key = crypto.getRandomValues(new Uint8Array(24)), data = new TextEncoder().encode(text);
	return Buffer.from([...key, ...data.map((b, i) => b ^ key[i % key.length] ^ (i & 255))]).toString('base64');
}

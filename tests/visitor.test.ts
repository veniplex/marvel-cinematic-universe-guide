import { describe, expect, it } from 'vitest';
import { isVisitor, scramble } from '../src/lib/server/visitor.ts';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const ask = (agent: string, more: Record<string, string> = {}) => isVisitor(new Headers({ host: 'www.mcu.guide', origin: 'https://www.mcu.guide', 'sec-fetch-site': 'same-origin', 'accept-language': 'de', 'x-reader': '1', 'user-agent': agent, ...more }));

describe('contact details', () => {
	it('are shown in ordinary browsers', () => {
		for (const agent of [CHROME, 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0', 'Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', 'Mozilla/5.0 (Linux; Android 15; SAMSUNG SM-S931B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36']) expect(ask(agent), agent).toBe(true);
	});
	it('stay hidden from crawlers, AI agents and tools', () => {
		for (const agent of ['', 'curl/8.9', 'python-requests/2.32', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/140.0.0.0 Safari/537.36', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.3; +https://openai.com/gptbot)', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot', 'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'Mozilla/5.0 (compatible; PerplexityBot/1.0)', 'CCBot/2.0 (https://commoncrawl.org/faq/)', 'Mozilla/5.0 (compatible; Bytespider)', 'Mozilla/5.0 (compatible; archive.org_bot)', CHROME.replace('Chrome', 'HeadlessChrome')]) expect(ask(agent), agent).toBe(false);
	});
	it('are not handed to other sites or plain requests', () => {
		expect(ask(CHROME, { origin: 'https://example.com' })).toBe(false); expect(ask(CHROME, { origin: 'null' })).toBe(false); expect(ask(CHROME, { 'sec-fetch-site': 'cross-site' })).toBe(false); expect(ask(CHROME, { 'x-reader': '' })).toBe(false);
	});
	it('are never sent in readable form', () => {
		const text = JSON.stringify(['Jane Doe', ['Example Street 1'], 'jane@example.com']), a = scramble(text), raw = Buffer.from(a, 'base64');
		expect(raw.toString('latin1')).not.toMatch(/Jane|Example|jane@example/i); expect(scramble(text)).not.toBe(a);
		const key = raw.subarray(0, 24); expect(Buffer.from(raw.subarray(24).map((b, i) => b ^ key[i % 24] ^ (i & 255))).toString()).toBe(text);
	});
});

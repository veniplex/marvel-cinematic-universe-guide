declare global {
	/** Day of the build (yyyy-mm-dd), so prerendered pages and the first render agree */
	const __BUILD_DAY__: string;
	/** Who runs the site, from .env */
	const __OPERATOR__: { name: string; address: string[]; email: string };
	namespace App {}
}
export {};

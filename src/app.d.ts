declare global {
	/** Day of the build (yyyy-mm-dd), so prerendered pages and the first render agree */
	const __BUILD_DAY__: string;
	namespace App {}
}
export {};

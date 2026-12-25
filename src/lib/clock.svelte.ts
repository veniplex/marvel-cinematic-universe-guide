/** Today's date. Starts with the build day the pages were rendered on and moves to the real one in the browser. */
class Clock {
	today = $state(__BUILD_DAY__);
	start() { const set = () => (this.today = new Date().toLocaleDateString('sv')); set(); document.addEventListener('visibilitychange', set); }
}
export const clock = new Clock();

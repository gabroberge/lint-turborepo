import { setImmediate } from "node:timers";

/** Resolves once the current event-loop turn has ended, after the callbacks it scheduled with `setImmediate`. */
export async function nextTurn(): Promise<void> {
	await new Promise((resolve) => {
		setImmediate(resolve);
	});
}

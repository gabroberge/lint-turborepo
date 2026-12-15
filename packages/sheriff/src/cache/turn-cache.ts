import { setImmediate } from "node:timers";

export interface TurnCache<K, V> {
	get(key: K): V | undefined;
	set(key: K, value: V): void;
}

/**
 * A map that empties itself once the current event-loop turn ends.
 *
 * Oxlint hands a whole batch of files to a plugin in one turn, so a value computed for one file is shared by the rest
 * of the batch. A long-lived process, such as the language server, lints in later turns: each starts from the disk
 * again and sees files and directories created or removed since.
 */
export function turnCache<K, V>(): TurnCache<K, V> {
	const values = new Map<K, V>();
	let clearScheduled = false;

	return {
		get(key) {
			return values.get(key);
		},
		set(key, value) {
			values.set(key, value);

			if (clearScheduled) {
				return;
			}

			clearScheduled = true;

			setImmediate(() => {
				values.clear();
				clearScheduled = false;
			}).unref();
		}
	};
}

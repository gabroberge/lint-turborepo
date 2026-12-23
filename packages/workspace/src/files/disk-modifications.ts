import { modificationTime } from "./modification-time";

export interface DiskModifications {
	/** The modification time of `file`, read from disk now. */
	check: (file: string) => number;
	/** Forget every modification time read: the next one asked for is read from disk. */
	clear: () => void;
	/** The modification time of `file` as last read, when that was less than the interval ago. Read from disk otherwise. */
	last: (file: string) => number;
}

interface DiskCheck {
	at: number;
	modified: number;
}

/**
 * The modification times of files, read from disk at most once per
 * `interval` milliseconds for each file unless a check is asked for.
 */
export function diskModifications(interval: number): DiskModifications {
	const checks = new Map<string, DiskCheck>();

	function check(file: string): number {
		const modified = modificationTime(file);
		checks.set(file, { at: performance.now(), modified });

		return modified;
	}

	return {
		check,
		clear() {
			checks.clear();
		},
		last(file) {
			const known = checks.get(file);
			if (known !== undefined && performance.now() - known.at < interval) {
				return known.modified;
			}

			return check(file);
		}
	};
}

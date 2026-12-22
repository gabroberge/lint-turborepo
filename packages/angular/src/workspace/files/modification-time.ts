import { statSync } from "node:fs";

/** When `file` was last modified on disk, in milliseconds, or `-1` when it does not exist. */
export function modificationTime(file: string): number {
	return statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? -1;
}

import { statSync } from "node:fs";

/** The modification time of a file that does not exist. */
export const MISSING = -1;

/** When `file` was last modified on disk, in milliseconds, or `MISSING` when it does not exist. */
export function modificationTime(file: string): number {
	return statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? MISSING;
}

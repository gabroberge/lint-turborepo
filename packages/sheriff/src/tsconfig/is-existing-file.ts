import { existsSync, lstatSync } from "node:fs";
import { isAbsolute } from "node:path";

/** Whether `path` is absolute and names a file, not a directory or a symlink. */
export function isExistingFile(path: string): boolean {
	return isAbsolute(path) && existsSync(path) && lstatSync(path).isFile();
}

import { isAbsolute, relative } from "node:path";

/** Whether `file` is in `directory` or in a directory below it. Both are absolute paths. */
export function isInside(directory: string, file: string): boolean {
	const path = relative(directory, file);

	return path !== "" && !path.startsWith("..") && !isAbsolute(path);
}

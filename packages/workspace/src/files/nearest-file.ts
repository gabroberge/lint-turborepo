import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

/** The file `name` of `directory`, or else of the nearest directory above it that has one. `null` when none has. */
export function nearestFile(directory: string, name: string): string | null {
	const file = join(directory, name);
	if (existsSync(file)) {
		return file;
	}

	const parent = dirname(directory);
	if (parent === directory) {
		return null;
	}

	return nearestFile(parent, name);
}

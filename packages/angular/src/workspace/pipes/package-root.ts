import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

/** The directory of the package that holds `file`: the nearest one above it with a `package.json`. `null` without one. */
export function packageRoot(file: string): string | null {
	const directory = dirname(file);
	if (directory === file) {
		return null;
	}

	if (existsSync(join(directory, "package.json"))) {
		return directory;
	}

	return packageRoot(directory);
}

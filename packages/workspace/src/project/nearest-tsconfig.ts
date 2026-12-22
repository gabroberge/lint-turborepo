import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

/** The `tsconfig.json` of `directory`, or else of the nearest directory above it that has one. `null` when none has. */
export function nearestTsconfig(directory: string): string | null {
	const tsconfig = join(directory, "tsconfig.json");
	if (existsSync(tsconfig)) {
		return tsconfig;
	}

	const parent = dirname(directory);
	if (parent === directory) {
		return null;
	}

	return nearestTsconfig(parent);
}

import { lstatSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

import { turnCache } from "../cache";

const tsConfigByDirectory = turnCache<string, string>();

/**
 * The closest `tsconfig.json` file above `file`. Like Sheriff, a symlink named `tsconfig.json` does not count.
 *
 * Every directory visited on the way up is cached until the event-loop turn ends.
 */
export function nearestTsConfig(file: string): string {
	const visited: string[] = [];
	let directory = dirname(file);
	let found = tsConfigByDirectory.get(directory);

	while (found === undefined) {
		visited.push(directory);

		const candidate = join(directory, "tsconfig.json");

		if (readdirSync(directory).includes("tsconfig.json") && lstatSync(candidate).isFile()) {
			found = candidate;
			break;
		}

		const parent = dirname(directory);

		if (parent === directory) {
			throw new Error(`cannot find tsconfig.json near ${file}`);
		}

		directory = parent;
		found = tsConfigByDirectory.get(directory);
	}

	for (const visitedDirectory of visited) {
		tsConfigByDirectory.set(visitedDirectory, found);
	}

	return found;
}

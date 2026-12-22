import { existsSync } from "node:fs";
import { dirname } from "node:path";

import { nearestTsconfig } from "./nearest-tsconfig";
import { referencedConfigs } from "./referenced-configs";

/**
 * The tsconfig files whose project may hold `file`: the nearest
 * `tsconfig.json` above it, then the projects it references, and theirs. The
 * order depends on those files alone, never on what was linted before.
 */
export function candidateConfigs(file: string): string[] {
	const nearest = nearestTsconfig(dirname(file));
	if (nearest === null) {
		return [];
	}

	const configs: string[] = [];
	const pending = [nearest];

	for (let tsconfig = pending.shift(); tsconfig !== undefined; tsconfig = pending.shift()) {
		if (configs.includes(tsconfig) || !existsSync(tsconfig)) {
			continue;
		}

		configs.push(tsconfig);
		pending.unshift(...referencedConfigs(tsconfig));
	}

	return configs;
}

import { readText } from "@gabroberge/typescript-workspace";

import { declaredPipePurities } from "./declared-pipe-purities";
import { packageScripts } from "./package-scripts";

/**
 * The purity of each pipe class the package at `root` compiles, by class
 * name. `null` for a name that two of its classes share with different
 * purities: the name alone does not tell them apart.
 */
export function packagePipePurities(root: string): Map<string, boolean | null> {
	const purities = new Map<string, boolean | null>();

	for (const script of packageScripts(root)) {
		const text = readText(script) ?? "";

		// Both functions that define a pipe end with `Pipe`: most scripts are not parsed.
		if (!text.includes("Pipe(")) {
			continue;
		}

		for (const [className, pure] of declaredPipePurities(text)) {
			if (purities.has(className) && purities.get(className) !== pure) {
				purities.set(className, null);

				continue;
			}

			purities.set(className, pure);
		}
	}

	return purities;
}

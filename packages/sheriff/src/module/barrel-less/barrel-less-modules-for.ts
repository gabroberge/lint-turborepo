import { turnCache } from "../../cache";
import type { Configuration } from "../../config";
import { findBarrelLessModules } from "./find-barrel-less-modules";

const barrelLessModules = turnCache<string, readonly string[]>();

/** The barrel-less modules of the project rooted at `rootDirectory`, searched once per root and event-loop turn. */
export function barrelLessModulesFor(rootDirectory: string, configuration: Configuration): readonly string[] {
	const cached = barrelLessModules.get(rootDirectory);

	if (cached !== undefined) {
		return cached;
	}

	const found = findBarrelLessModules(configuration.modules, rootDirectory, configuration.barrelFileName);

	barrelLessModules.set(rootDirectory, found);

	return found;
}

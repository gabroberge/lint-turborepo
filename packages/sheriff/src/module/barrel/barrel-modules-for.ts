import { findBarrelModules } from "./find-barrel-modules";

const barrelModules = new Map<string, readonly string[]>();

/** The barrel modules under `projectDirectory`, searched once per directory, barrel name and process. */
export function barrelModulesFor(projectDirectory: string, barrelFileName: string): readonly string[] {
	const key = `${projectDirectory}\0${barrelFileName}`;
	const cached = barrelModules.get(key);

	if (cached !== undefined) {
		return cached;
	}

	const found = findBarrelModules(projectDirectory, barrelFileName);

	barrelModules.set(key, found);

	return found;
}

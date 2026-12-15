import type { ModuleInfo } from "./module-info";

/**
 * The module of `file`: the longest module path its own path starts with.
 *
 * Like Sheriff, paths are compared as text, so `/a/b` also contains `/a/bc/file.ts`.
 */
export function moduleOf(modules: readonly ModuleInfo[], file: string): ModuleInfo {
	let closest: ModuleInfo | undefined = undefined;

	for (const module of modules) {
		if (file.startsWith(module.path) && module.path.length > (closest?.path.length ?? -1)) {
			closest = module;
		}
	}

	if (closest === undefined) {
		throw new Error(`findClosestModule for ${file}`);
	}

	return closest;
}

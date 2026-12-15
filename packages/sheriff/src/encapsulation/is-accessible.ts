import { relative } from "node:path";

import type { Configuration } from "../config";
import type { ModuleInfo } from "../module";
import { barrelPath } from "./barrel-path";
import { isExposed } from "./is-exposed";

/**
 * Whether a file of `ownModule` may import `importedPath`, which belongs to `importedModule`.
 *
 * Any file of the same module is accessible, so is the root module with `excludeRoot`. Otherwise only the barrel file
 * of a barrel module, or a file outside the encapsulated part of a barrel-less module when they are enabled.
 */
export function isAccessible(
	importedModule: ModuleInfo,
	importedPath: string,
	ownModule: string,
	rootDirectory: string,
	configuration: Configuration
): boolean {
	if (importedModule.path === ownModule) {
		return true;
	}

	if (configuration.excludeRoot && importedModule.path === rootDirectory) {
		return true;
	}

	if (importedModule.hasBarrel) {
		return barrelPath(importedModule, configuration.barrelFileName) === importedPath;
	}

	return (
		configuration.enableBarrelLess &&
		isExposed(relative(importedModule.path, importedPath), configuration.encapsulationPattern)
	);
}

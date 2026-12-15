import type { Configuration } from "../config";
import { barrelLessModulesFor } from "./barrel-less/barrel-less-modules-for";
import { barrelModulesFor } from "./barrel/barrel-modules-for";
import type { ModuleInfo } from "./module-info";
import { projectDirectories } from "./project-directories";

/**
 * The modules visible to a linted file and its imports, `files`: the root module, the barrel-less modules when
 * enabled, and the barrel modules of their project directories. A barrel module replaces a barrel-less one at the same
 * path.
 */
export function projectModules(
	rootDirectory: string,
	configuration: Configuration,
	files: readonly string[]
): ModuleInfo[] {
	const modules = new Map<string, ModuleInfo>();

	if (configuration.enableBarrelLess) {
		for (const path of barrelLessModulesFor(rootDirectory, configuration)) {
			modules.set(path, { hasBarrel: false, path });
		}
	}

	for (const projectDirectory of projectDirectories(rootDirectory, files)) {
		for (const path of barrelModulesFor(projectDirectory, configuration.barrelFileName)) {
			modules.set(path, { hasBarrel: true, path });
		}
	}

	modules.set(rootDirectory, { hasBarrel: false, path: rootDirectory });

	return [...modules.values()];
}

import { existsSync } from "node:fs";
import { join } from "node:path";

import type { ModuleConfig } from "../../config";
import { matchingDirectories } from "./matching-directories";
import { modulePatterns } from "./module-patterns";
import { patternTree } from "./pattern-tree";

/**
 * The directories that `modules` declares, found by walking the file system from `rootDirectory`.
 *
 * A directory with a barrel file is left out: it is a barrel module.
 */
export function findBarrelLessModules(modules: ModuleConfig, rootDirectory: string, barrelFileName: string): string[] {
	return matchingDirectories(patternTree(modulePatterns(modules)), rootDirectory).filter(
		(directory) => !existsSync(join(directory, barrelFileName))
	);
}

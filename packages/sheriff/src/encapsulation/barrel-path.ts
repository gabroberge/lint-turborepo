import { existsSync } from "node:fs";
import { join } from "node:path";

import type { ModuleInfo } from "../module";

/**
 * The barrel file of a barrel module, under the configured name.
 *
 * Barrel modules are found case-insensitively, but like Sheriff, the configured name must exist as written.
 */
export function barrelPath(module: ModuleInfo, barrelFileName: string): string {
	const path = join(module.path, barrelFileName);

	if (!existsSync(path)) {
		throw new Error(`FsPath: ${path} does not exist`);
	}

	return path;
}

import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * The directories under `directory` that contain `barrelFileName`, compared case-insensitively.
 *
 * Like Sheriff, the walk does not follow symlinks, and it does not skip any directory, `node_modules` included.
 */
export function findBarrelModules(directory: string, barrelFileName: string): string[] {
	const found: string[] = [];

	for (const entry of readdirSync(directory)) {
		const path = join(directory, entry);
		const stats = lstatSync(path);

		if (stats.isFile() && entry.toLowerCase() === barrelFileName.toLowerCase()) {
			found.push(directory);
		}

		if (stats.isDirectory()) {
			found.push(...findBarrelModules(path, barrelFileName));
		}
	}

	return found;
}

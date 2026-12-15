import { isExistingFile } from "./is-existing-file";
import type { ResolveModule } from "./resolve-module";
import { wildcardPrefix } from "./wildcard-prefix";

/**
 * Resolve `moduleName` through the project's path aliases, as Sheriff does before any other resolution.
 *
 * A wildcard alias (`@app/*`) applies to every import starting with its prefix, an exact alias to that import only.
 * When the mapped target is a file, it is the result; otherwise TypeScript resolves the mapped path. `undefined` means
 * no alias resolved the import.
 */
export function resolvePotentialTsPath(
	moduleName: string,
	paths: Readonly<Record<string, string>>,
	resolveModule: ResolveModule
): string | undefined {
	let mapped: string | undefined = undefined;

	for (const [alias, target] of Object.entries(paths)) {
		const prefix = wildcardPrefix(alias);

		if (prefix !== undefined && moduleName.startsWith(prefix)) {
			mapped = moduleName.replace(prefix, target);
		} else if (alias === moduleName) {
			mapped = target;
		}

		// Like Sheriff, a mapping found for an earlier alias is retried for every later one.
		if (mapped === undefined || mapped === "") {
			continue;
		}

		if (isExistingFile(mapped)) {
			return mapped;
		}

		const resolved = resolveModule(mapped).resolvedModule;

		if (resolved !== undefined) {
			return resolved.resolvedFileName;
		}
	}

	return undefined;
}

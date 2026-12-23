import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

import { tsExtendsResolution } from "../error";
import type { TypeScript } from "../typescript";
import { resolvePotentialTsPath } from "./resolve-potential-ts-path";

/**
 * The file that `extendsPath`, written in the config at `currentPath`, points to.
 *
 * A path relative to the config wins. Otherwise it is an alias or a package, which Sheriff resolves from the config's
 * directory with default compiler options. `tsConfigPath`, the start of the chain, only names the config in the error.
 */
export function extendedConfigPath(
	ts: TypeScript,
	tsConfigPath: string,
	currentPath: string,
	extendsPath: string,
	paths: Readonly<Record<string, string>>
): string {
	const directory = dirname(currentPath);
	const relativeCandidate = join(directory, extendsPath);

	if (existsSync(relativeCandidate)) {
		return relativeCandidate;
	}

	const resolved = resolvePotentialTsPath(extendsPath, paths, (moduleName) =>
		ts.resolveModuleName(moduleName, directory, {}, ts.sys)
	);

	if (resolved === undefined) {
		throw tsExtendsResolution(tsConfigPath, extendsPath);
	}

	return resolved;
}

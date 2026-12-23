import { dirname, join } from "node:path";

import type { TypeScript } from "../typescript";
import { aliasTarget } from "./alias-target";
import { extendedConfigPath } from "./extended-config-path";
import { readTsConfig } from "./read-ts-config";

export interface TsConfigContext {
	/** The `baseUrl` of the closest config in the `extends` chain that sets one, as an absolute path. */
	baseUrl: string | undefined;
	/** Path aliases mapped to the absolute file or directory of their first target, without a trailing `/*`. */
	paths: Record<string, string>;
	/** The directory of the last config of the `extends` chain: the project root. */
	rootDirectory: string;
}

/**
 * Walk the `extends` chain of `tsConfigPath` the way Sheriff does.
 *
 * As in Sheriff, a config further up the chain overrides the aliases of the configs that extend it.
 */
export function tsConfigContext(ts: TypeScript, tsConfigPath: string): TsConfigContext {
	const paths: Record<string, string> = {};
	let baseUrl: string | undefined = undefined;
	let currentPath = tsConfigPath;

	for (;;) {
		const directory = dirname(currentPath);
		const config = readTsConfig(ts, currentPath);
		const compilerOptions = config.compilerOptions ?? {};

		if (baseUrl === undefined && compilerOptions.baseUrl !== undefined && compilerOptions.baseUrl !== "") {
			baseUrl = join(directory, compilerOptions.baseUrl);
		}

		for (const [alias, targets] of Object.entries(compilerOptions.paths ?? {})) {
			paths[alias] = aliasTarget(directory, compilerOptions.baseUrl, alias, targets);
		}

		if (config.extends === undefined || config.extends === "") {
			return { baseUrl, paths, rootDirectory: directory };
		}

		currentPath = extendedConfigPath(ts, tsConfigPath, currentPath, config.extends, paths);
	}
}

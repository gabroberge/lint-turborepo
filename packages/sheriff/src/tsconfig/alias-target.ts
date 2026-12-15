import { existsSync } from "node:fs";
import { join } from "node:path";

import { invalidPath } from "../error";
import { aliasBase } from "./alias-base";
import { stripWildcard } from "./strip-wildcard";

/**
 * The absolute path of the first target of `alias`, without a trailing `/*`, as Sheriff maps it.
 *
 * A target written without its `.ts` extension falls back to the `.ts` file. A target that does not exist is an error.
 */
export function aliasTarget(
	directory: string,
	baseUrl: string | undefined,
	alias: string,
	targets: readonly string[]
): string {
	const [target = ""] = targets;
	const candidate = join(directory, aliasBase(baseUrl), stripWildcard(target));

	if (existsSync(candidate)) {
		return candidate;
	}

	if (!candidate.endsWith(".ts") && existsSync(`${candidate}.ts`)) {
		return `${candidate}.ts`;
	}

	throw invalidPath(alias, target);
}

import { sep } from "node:path";

import type { ModuleConfig } from "../config";
import { noAssignedTag } from "../error";
import { tagsFromConfig } from "./tags-from-config";

/**
 * The tags of the module in `moduleDirectory`, a port of Sheriff's tag calculation.
 *
 * The root module is tagged `root`. Otherwise the path below the root is matched against `modules`. An untagged module
 * is `noTag` with `autoTagging`, an error without it.
 */
export function tagsForModule(
	moduleDirectory: string,
	rootDirectory: string,
	modules: ModuleConfig,
	autoTagging: boolean
): string[] {
	if (moduleDirectory === rootDirectory) {
		return ["root"];
	}

	const segments = moduleDirectory.slice(rootDirectory.length + 1).split(sep);
	const tags = tagsFromConfig(segments, modules, {}, moduleDirectory, []);

	if (tags !== undefined) {
		return tags;
	}

	if (!autoTagging) {
		throw noAssignedTag(moduleDirectory);
	}

	return ["noTag"];
}

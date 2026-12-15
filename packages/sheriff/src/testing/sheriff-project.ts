import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";

/** A temporary project with an empty `tsconfig.json` at its root, unless `files` brings its own. */
export function sheriffProject(files: Readonly<Record<string, string>>): FileTree {
	return createFileTree({ "tsconfig.json": "{}", ...files });
}

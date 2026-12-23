import type { TypescriptWorkspace } from "@gabroberge/typescript-workspace";
import { typescriptWorkspace } from "@gabroberge/typescript-workspace";

import { loadedTypescript } from "./loaded-typescript";

const DISK_CHECK_INTERVAL = 1000;

let workspace: TypescriptWorkspace | undefined;

/** The workspace of the process: every rule shares its projects and their programs. */
export function sharedWorkspace(): TypescriptWorkspace {
	workspace ??= typescriptWorkspace(loadedTypescript, DISK_CHECK_INTERVAL);

	return workspace;
}

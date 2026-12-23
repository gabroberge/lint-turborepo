import { ensurePackageBuild } from "@gabroberge/oxlint-testing";

import { packageRoot } from "./package-root";

/** Vitest global setup: the spec that runs the plugin in a process of its own loads it from `dist`. */
export function setup(): void {
	ensurePackageBuild(packageRoot);
}

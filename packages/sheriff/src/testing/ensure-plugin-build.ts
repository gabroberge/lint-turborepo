import { ensurePackageBuild } from "@gabroberge/oxlint-testing";

import { packageRoot } from "./package-root";

/** Vitest global setup: the specs that run the plugin in a process of its own load it from `dist`. */
export function setup(): void {
	ensurePackageBuild(packageRoot);
}

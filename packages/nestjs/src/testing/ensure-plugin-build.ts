import { ensurePackageBuild } from "@gabroberge/oxlint-testing";

import { packageRoot } from "./package-root";

/** Vitest global setup: the specs that lint with Oxlint load the plugin from `dist`. */
export function setup(): void {
	ensurePackageBuild(packageRoot);
}

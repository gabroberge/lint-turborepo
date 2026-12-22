import { ensurePackageBuild } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";

/** Vitest global setup: the spec on the loading of `typescript` runs the plugin from `dist`. */
export function setup(): void {
	ensurePackageBuild(fileURLToPath(new URL("../../", import.meta.url)));
}

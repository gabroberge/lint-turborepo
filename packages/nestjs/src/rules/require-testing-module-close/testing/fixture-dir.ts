import { fileURLToPath } from "node:url";

/**
 * A script that compiles three testing modules around a provider with
 * `onModuleDestroy`: one left open, one closed, and one whose application is
 * closed in its place.
 */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/require-testing-module-close", import.meta.url)
);

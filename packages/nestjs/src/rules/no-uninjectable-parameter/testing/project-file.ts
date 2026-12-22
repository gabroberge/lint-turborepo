import { join } from "node:path";

import { fixtureDir } from "./fixture-dir";

/**
 * A fixture project of the rule, by what its `tsconfig.json` says of
 * decorator metadata: both options enabled, `emitDecoratorMetadata` set to
 * `false`, or neither option set.
 */
export type FixtureProject = "disabled" | "enabled" | "unset";

/** The absolute path of the source file `name` of a fixture project. */
export function projectFile(project: FixtureProject, name: string): string {
	return join(fixtureDir, project, "src", name);
}

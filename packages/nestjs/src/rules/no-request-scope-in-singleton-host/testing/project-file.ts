import { join } from "node:path";

import { fixtureDir } from "./fixture-dir";

/** The absolute path of the source file `name` of the fixture project. */
export function projectFile(name: string): string {
	return join(fixtureDir, "project/src", name);
}

import { join } from "node:path";

import { packageRoot } from "../package-root";

/** The absolute path of a file of the `module-index` fixture project, a Nest monorepo of two applications and a library. */
export function fixtureFile(path: string): string {
	return join(packageRoot, "fixtures/module-index", path);
}

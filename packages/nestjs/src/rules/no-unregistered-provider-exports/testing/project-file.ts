import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/** The absolute path of a source file of the fixture project of the rule, a TypeScript project of NestJS modules. */
export function projectFile(path: string): string {
	return join(packageRoot, "fixtures/no-unregistered-provider-exports/src", path);
}

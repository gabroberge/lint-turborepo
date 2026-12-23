import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project of modules that
 * list classes of other files, and `runtime`, Nest applications that print
 * what happens to a class listed in an array that takes another kind.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/no-misplaced-module-metadata");

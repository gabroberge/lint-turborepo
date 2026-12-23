import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project whose entry
 * file passes its application to a setup function of another file, with
 * variants of that function, and `runtime`, Nest applications that print
 * what a termination signal does to them.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/require-shutdown-hooks");

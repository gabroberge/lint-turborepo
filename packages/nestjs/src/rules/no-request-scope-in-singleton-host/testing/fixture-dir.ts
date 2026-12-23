import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project of strategies
 * and scheduled classes that inject providers of another file, and
 * `passport` and `schedule`, Nest applications that print what happens to a
 * request-scoped host of each kind.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/no-request-scope-in-singleton-host");

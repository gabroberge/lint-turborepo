import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project of two modules
 * and the classes they instantiate; `emitted`, classes whose constructor
 * metadata is read from the output of `tsc`; and `runtime`, Nest
 * applications that print what classes without a decorator receive.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/require-injectable-decorator");

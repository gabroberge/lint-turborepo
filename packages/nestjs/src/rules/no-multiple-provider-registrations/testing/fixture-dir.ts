import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project whose modules
 * provide classes of another file, some of them several times, and
 * `runtime`, Nest applications that print how many instances of a provider
 * its consumers get.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/no-multiple-provider-registrations");

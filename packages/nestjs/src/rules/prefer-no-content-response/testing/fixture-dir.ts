import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, a TypeScript project of controllers,
 * and `runtime`, a Nest application on Express that requests each of its
 * routes and prints the status of the response and whether its body is empty.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/prefer-no-content-response");

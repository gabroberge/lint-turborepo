import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `project`, an application whose modules are all
 * readable; `incomplete`, one with a module that cannot be read; `monorepo`,
 * an application and two library packages, one of them a TypeScript project
 * of its own; and `runtime`, Nest applications that print what happens to an
 * injectable no module provides and to a controller no module lists.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/no-unprovided-injectable");

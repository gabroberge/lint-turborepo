import { join } from "node:path";

import { fixturesDir } from "./fixtures-dir";

/**
 * A monorepo laid out as the Nest CLI generates one: a root `tsconfig.json`
 * that maps `@app/shared` to `libs/shared/src`, and a `tsconfig.app.json` or
 * `tsconfig.lib.json` in each of `apps/api`, `apps/worker` and `libs/shared`.
 */
export const nestMonorepoFixture: string = join(fixturesDir, "nest-monorepo");

import { join } from "node:path";

import { fixturesDir } from "./fixtures-dir";

/**
 * The workspace fixture: a `tsconfig.json` that references the projects of
 * `tsconfig.app.json`, over `app/`, and of `tsconfig.spec.json`, over `spec/`.
 */
export const workspaceFixture: string = join(fixturesDir, "workspace");

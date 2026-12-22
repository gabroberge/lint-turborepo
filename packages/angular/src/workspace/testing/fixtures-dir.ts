import { fileURLToPath } from "node:url";

/** The package's fixtures: a project created here resolves `@angular/core` like the package does. */
export const fixturesDir: string = fileURLToPath(new URL("../../../fixtures", import.meta.url));

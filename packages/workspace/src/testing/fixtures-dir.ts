import { fileURLToPath } from "node:url";

/** The package's fixtures. */
export const fixturesDir: string = fileURLToPath(new URL("../../fixtures", import.meta.url));

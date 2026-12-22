import { fixtureDir } from "../../../testing/fixture-dir";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, and components that name `.html` files in `templateUrl`.
 */
export const fixtureProject: string = fixtureDir("no-unstable-track-expression");

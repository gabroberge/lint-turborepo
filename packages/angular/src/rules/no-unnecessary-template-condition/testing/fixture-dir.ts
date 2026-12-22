import { fixtureDir } from "../../../testing/fixture-dir";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, and components that name `.html` files in `templateUrl`.
 */
export const conditionFixtureDir: string = fixtureDir("no-unnecessary-template-condition");

/** A project of the fixture without `strictNullChecks`: a component file each test lints its own code under. */
export const looseFixtureDir: string = fixtureDir("no-unnecessary-template-condition/loose");

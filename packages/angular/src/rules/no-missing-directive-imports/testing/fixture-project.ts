import { fixtureDir } from "../../../testing/fixture-dir";

/**
 * The typed fixture project: directives declared without being imported,
 * a file that loads `@angular/forms` and `@angular/router`, a component
 * file each test lints its own code under, and components that name `.html`
 * files in `templateUrl`.
 */
export const fixtureProject: string = fixtureDir("no-missing-directive-imports");

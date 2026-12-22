import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, a library of deprecated and current APIs, and components that name
 * `.html` files in `templateUrl`.
 */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-deprecated-template-api", import.meta.url)
);

import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, and components that name `.html` files in `templateUrl`.
 */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/prefer-exhaustive-template-switch", import.meta.url)
);

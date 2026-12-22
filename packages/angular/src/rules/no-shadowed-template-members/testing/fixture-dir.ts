import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, and components that name `.html` files in `templateUrl`.
 */
export const shadowFixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-shadowed-template-members", import.meta.url)
);

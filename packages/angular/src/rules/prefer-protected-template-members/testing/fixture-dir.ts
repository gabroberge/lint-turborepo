import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, components that name `.html` files in `templateUrl`, and `Cart`,
 * whose `checkout` another component calls.
 */
export const protectedMembersFixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/prefer-protected-template-members", import.meta.url)
);

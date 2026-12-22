import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, components that name `.html` files in `templateUrl`, and `Base`,
 * a component that another class extends.
 */
export const unusedMembersFixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-unused-component-members", import.meta.url)
);

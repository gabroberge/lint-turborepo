import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, and components that name `.html` files in `templateUrl`.
 */
export const plusProject: string = fileURLToPath(
	new URL("../../../../fixtures/restrict-template-plus-operands", import.meta.url)
);

import { fileURLToPath } from "node:url";

/**
 * The typed fixture project: a component file each test lints its own code
 * under, a pipe of the application named `async`, and components that name
 * `.html` files in `templateUrl`.
 */
export const fixtureDir: string = fileURLToPath(new URL("../../../../fixtures/no-async-pipe", import.meta.url));

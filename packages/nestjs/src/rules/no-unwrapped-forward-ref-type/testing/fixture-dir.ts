import { fileURLToPath } from "node:url";

/**
 * Three Nest applications whose `UsersService` and `ProfileService` inject
 * each other through `forwardRef()`: `parameter` and `property` type the
 * injection as the class, `wrapped` as a wrapper alias of it.
 */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-unwrapped-forward-ref-type", import.meta.url)
);

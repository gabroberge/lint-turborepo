import { fileURLToPath } from "node:url";

/**
 * The typed fixture project of a rule, by the name of its directory under
 * the package's fixtures: a `component.ts` that each test lints its own
 * code under, and components that name `.html` files in `templateUrl`.
 */
export function fixtureDir(name: string): string {
	return fileURLToPath(new URL(`../../fixtures/${name}`, import.meta.url));
}

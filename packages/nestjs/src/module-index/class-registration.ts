import type { IndexedClass, ModuleIndex } from "./module-index";

/**
 * Whether the modules of a project register a class:
 *
 * - `registered`: a module lists it in `providers` or `controllers`, by name
 *   or behind `forwardRef`, or a provider object of a module names it as its
 *   `provide` token, with `useClass` or with `useExisting`;
 * - `unregistered`: none does, and every module could be read completely;
 * - `unknown`: none that could be read does, and a module has a part that
 *   could not, which may name the class.
 */
export type ClassRegistration = "registered" | "unknown" | "unregistered";

/**
 * How the modules of `index` register the class `indexed`, in `@Module` and
 * in the objects static methods return. The class is matched by its
 * declaration. A class that `exports` or `imports` alone name is not
 * registered, and neither is one a testing module provides, which is no
 * `@Module` class.
 */
export function classRegistration(index: ModuleIndex, indexed: IndexedClass): ClassRegistration {
	if (isRegistered(index, indexed)) {
		return "registered";
	}

	if (index.modules.some((module) => !module.complete)) {
		return "unknown";
	}

	return "unregistered";
}

function isRegistered(index: ModuleIndex, indexed: IndexedClass): boolean {
	return (
		indexed.listings.some((listing) => listing.role === "controllers" || listing.role === "providers") ||
		indexed.instantiations.some((instantiation) => instantiation.kind === "module") ||
		index.registrations(indexed.token).length > 0 ||
		index.aliases(indexed.token).length > 0
	);
}

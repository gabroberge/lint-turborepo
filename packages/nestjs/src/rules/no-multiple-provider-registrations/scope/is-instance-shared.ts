import type { InjectionScope } from "../../../injection-scope";

/**
 * Whether the consumers of one module share an instance of a class that
 * declares `scope`, so that a second module providing the class splits it
 * in two. So it is for the default scope, for a class that declares none
 * (`null`), and for the request scope, within a request. A transient
 * provider is instantiated for each consumer wherever it is provided, and a
 * scope that cannot be read may be transient.
 */
export function isInstanceShared(scope: InjectionScope | null): boolean {
	return scope !== "transient" && scope !== "unknown";
}

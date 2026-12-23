import type { ModuleDefinition, SourcedEntry, TokenIdentity } from "../module-metadata";
import type { InstantiationRole } from "./module-index";

export interface InstantiatedToken {
	role: InstantiationRole;
	token: TokenIdentity;
}

/**
 * The tokens a module has Nest instantiate as classes, in `@Module` and in
 * the objects its static methods return, each with the place that names it:
 * a reference in `controllers` or `providers`, or the `useClass` of a
 * provider object of `providers`. A provider with `useExisting`, `useFactory`
 * or `useValue` instantiates nothing, and neither does a forward reference
 * or a dynamic module call.
 */
export function instantiatedTokens(definition: ModuleDefinition<SourcedEntry>): InstantiatedToken[] {
	return [definition.decorator, ...definition.dynamic].flatMap((metadata) => [
		...metadata.controllers.entries.flatMap((entry) => instantiated(entry, "controllers")),
		...metadata.providers.entries.flatMap((entry) => instantiated(entry, "providers"))
	]);
}

function instantiated(entry: SourcedEntry, role: "controllers" | "providers"): InstantiatedToken[] {
	if (entry.kind === "reference") {
		return [{ role, token: entry.token }];
	}

	if (entry.kind !== "provider" || entry.implementation === null || role !== "providers") {
		return [];
	}

	return [{ role: "useClass", token: entry.implementation }];
}

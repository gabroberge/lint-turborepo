import type { InjectionScope } from "./injection-scope";

const SCOPE_MEMBERS: ReadonlyMap<string, InjectionScope> = new Map([
	["DEFAULT", "default"],
	["REQUEST", "request"],
	["TRANSIENT", "transient"]
]);

/** The scope a member of the `Scope` enum of `@nestjs/common` names, `unknown` for any other name. */
export function memberScope(name: string): InjectionScope {
	return SCOPE_MEMBERS.get(name) ?? "unknown";
}

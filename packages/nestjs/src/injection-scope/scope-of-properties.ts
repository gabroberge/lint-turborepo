import type { InjectionScope } from "./injection-scope";

interface KeyedProperty {
	key: string;
}

/**
 * The scope an options object declares, from its static properties and the
 * number of properties it is written with: unknown when some of them are not
 * static, since any may set the scope, the default scope without a `scope`
 * property, or else what `read` makes of that property.
 */
export function scopeOfProperties<Property extends KeyedProperty>(
	properties: readonly Property[],
	written: number,
	read: (scope: Property) => InjectionScope
): InjectionScope {
	if (properties.length !== written) {
		return "unknown";
	}

	const scope = properties.find((property) => property.key === "scope");
	if (scope === undefined) {
		return "default";
	}

	return read(scope);
}

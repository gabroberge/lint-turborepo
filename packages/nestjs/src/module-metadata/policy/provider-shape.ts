import type { ProviderUse } from "./provider-use";
import { providerUse } from "./provider-use";

export interface ProviderShape<Property> {
	/** The `provide` property. */
	provide: Property;
	use: ProviderUse;
}

interface KeyedProperty {
	key: string;
}

/**
 * What makes an object a provider that can be read, from its static
 * properties and the number of properties it is written with: its `provide`
 * and the one way it supplies its token. `null` when a property is not
 * static, when it has no `provide`, or not exactly one of `useClass`,
 * `useExisting`, `useFactory` and `useValue`.
 */
export function providerShape<Property extends KeyedProperty>(
	properties: readonly Property[],
	written: number
): ProviderShape<Property> | null {
	const provide = properties.find((property) => property.key === "provide");
	const use = providerUse(properties.map((property) => property.key));
	if (provide === undefined || use === null || properties.length !== written) {
		return null;
	}

	return { provide, use };
}

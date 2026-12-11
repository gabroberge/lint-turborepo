/**
 * Arrays whose order Angular ignores: they make declarations, directives,
 * pipes and schemas available, list the components to bootstrap, or declare
 * inputs and outputs by name.
 */
const ORDER_FREE_KEYS: Readonly<Record<string, readonly string[]>> = {
	Component: ["imports", "inputs", "outputs", "schemas"],
	Directive: ["inputs", "outputs"],
	NgModule: ["bootstrap", "declarations", "entryComponents", "exports", "schemas"]
};

/**
 * Arrays whose order can change behavior: the last provider of a token wins,
 * `multi` providers run in array order, and an NgModule's later imports
 * override the providers and routes of earlier ones.
 */
const ORDER_SENSITIVE_KEYS: Readonly<Record<string, readonly string[]>> = {
	Component: ["providers", "viewProviders"],
	Directive: ["providers"],
	NgModule: ["imports", "providers"]
};

/** The metadata keys to sort for a decorator, or an empty list for any other decorator. */
export function sortedKeys(decorator: string, sortOrderSensitive: boolean): readonly string[] {
	const orderFree = ORDER_FREE_KEYS[decorator] ?? [];
	if (!sortOrderSensitive) {
		return orderFree;
	}

	return [...orderFree, ...(ORDER_SENSITIVE_KEYS[decorator] ?? [])];
}

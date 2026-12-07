/** The value itself when it is an array, otherwise an array that holds it. */
export function asArray<Item>(value: Item | readonly Item[]): readonly Item[] {
	if (Array.isArray(value)) {
		return value;
	}

	return [value as Item];
}

/** `-0` keeps its own key: `toBe` and `Object.is` tell it apart from `0`. */
export function numberKey(value: number): string {
	if (Object.is(value, -0)) {
		return "n-0";
	}

	return `n${String(value)}`;
}

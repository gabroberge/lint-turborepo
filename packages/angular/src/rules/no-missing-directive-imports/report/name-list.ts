/** Names as a diagnostic lists them, each in backticks: `` `A` ``, `` `A` and `B` ``, `` `A`, `B` and `C` ``. */
export function nameList(names: readonly string[]): string {
	const quoted = names.map((name) => `\`${name}\``);
	const last = quoted.pop();

	if (quoted.length === 0) {
		return last ?? "";
	}

	return `${quoted.join(", ")} and ${String(last)}`;
}

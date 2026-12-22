import type { ValueKind } from "@gabroberge/typescript-ast";

const VALUES: Readonly<Record<ValueKind, string>> = {
	boolean: "`false`",
	nullish: "`null` or `undefined`",
	number: "`0` or `NaN`",
	object: "",
	string: "an empty string"
};

const ORDER: readonly ValueKind[] = ["nullish", "boolean", "number", "string"];

/** The falsy values of those kinds, as a diagnostic lists them: ``for `null` or `undefined`, and for `0` or `NaN` ``. */
export function falsyValues(kinds: ReadonlySet<ValueKind>): string {
	return ORDER.filter((kind) => kinds.has(kind))
		.map((kind) => `for ${VALUES[kind]}`)
		.join(", and ");
}

import type { PoorStringKind } from "@gabroberge/typescript-ast";

const RENDERS: Readonly<Record<PoorStringKind, string>> = {
	function: "the source code of the function",
	nullish: "`null` or `undefined`",
	object: "`[object Object]`"
};

const ORDER: readonly PoorStringKind[] = ["object", "function", "nullish"];

const LIST = new Intl.ListFormat("en", { type: "conjunction" });

/** What values of those kinds are converted to, as a diagnostic lists it: ``the source code of the function and `null` or `undefined` ``. */
export function rendersAs(kinds: ReadonlySet<PoorStringKind>): string {
	return LIST.format(ORDER.filter((kind) => kinds.has(kind)).map((kind) => RENDERS[kind]));
}

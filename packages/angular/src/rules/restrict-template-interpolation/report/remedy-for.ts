import type { PoorStringKind } from "@gabroberge/typescript-ast";

const REMEDIES: Readonly<Record<PoorStringKind, string>> = {
	function: "call it",
	nullish: "give it a default with `??`",
	object: "read a property or format the value"
};

const ORDER: readonly PoorStringKind[] = ["object", "function", "nullish"];

const LIST = new Intl.ListFormat("en", { type: "disjunction" });

/** What to do about values of those kinds, as a diagnostic says it: ``read a property or format the value, or call it``. */
export function remedyFor(kinds: ReadonlySet<PoorStringKind>): string {
	return LIST.format(ORDER.filter((kind) => kinds.has(kind)).map((kind) => REMEDIES[kind]));
}

import type { ModuleEntry, ModuleMetadata } from "../../../module-metadata";

/** A reference a module writes in one of the arrays that each take one kind of class. */
export interface ClassReference<Entry extends ModuleEntry> {
	array: ModuleArray;
	entry: Entry;
}

export type ModuleArray = "controllers" | "imports" | "providers";

const ARRAYS: readonly ModuleArray[] = ["controllers", "imports", "providers"];

/**
 * The entries of `imports`, `controllers` and `providers` that may name a
 * class, each with its array: a name that is not a string, in any of the
 * three, and a `forwardRef(() => X)` in `imports`, where Nest reads it as
 * `X`. Provider objects, dynamic module calls and entries that cannot be
 * read name no class, and `exports` takes any of them.
 */
export function classReferences<Entry extends ModuleEntry>(metadata: ModuleMetadata<Entry>): ClassReference<Entry>[] {
	return ARRAYS.flatMap((array) =>
		metadata[array].entries.filter((entry) => namesClass(array, entry)).map((entry) => ({ array, entry }))
	);
}

function namesClass(array: ModuleArray, entry: ModuleEntry): boolean {
	if (entry.kind === "forward-reference") {
		return array === "imports";
	}

	return entry.kind === "reference" && entry.token.kind !== "string";
}

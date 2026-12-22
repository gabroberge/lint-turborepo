import type { ReferenceEntry } from "../model/module-entry";

/** A reference to the class `name`, imported from `source`. */
export function referenceTo(name: string, source = "./imported"): ReferenceEntry {
	return { kind: "reference", token: { kind: "import", name, source } };
}

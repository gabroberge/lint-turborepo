import type { TypeScript } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

import { bindingCount } from "./binding-count";
import { declaredClass } from "./declared-class";
import { exportedClassFrom } from "./exported-class-from";
import { importedBinding } from "./imported-binding";
import type { Located } from "./located";
import { markVisit } from "./mark-visit";

/**
 * The class bound to `name` in this file: a declaration, a const class
 * expression, or a relative import of an exported class. A name with more
 * than one binding is unknown.
 */
export function locateClass(ts: TypeScript, source: SourceFile, name: string, visited: Set<string>): Located | null {
	if (!markVisit(visited, "local", source.fileName, name)) {
		return null;
	}

	if (bindingCount(ts, source, name) > 1) {
		return null;
	}

	const declared = declaredClass(ts, source, name);
	if (declared !== null) {
		return declared;
	}

	const imported = importedBinding(ts, source, name);
	if (imported === null) {
		return null;
	}

	return exportedClassFrom(ts, source, imported.specifier, imported.imported, visited);
}

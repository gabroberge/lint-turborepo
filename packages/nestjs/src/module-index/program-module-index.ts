import type { TypeScript } from "@gabroberge/typescript-ast";
import type { Program } from "typescript";

import { buildModuleIndex } from "./build-module-index";
import type { ModuleIndex } from "./module-index";

const indexes = new WeakMap<Program, ModuleIndex>();

/**
 * The module index of a program, built the first time the program is asked
 * for and kept as long as the program is. The workspace gives the same
 * program while nothing changed and a new one after any change, an unsaved
 * edit of the linted file included, so the index is rebuilt exactly then.
 */
export function programModuleIndex(ts: TypeScript, program: Program): ModuleIndex {
	const known = indexes.get(program);
	if (known !== undefined) {
		return known;
	}

	const index = buildModuleIndex({ checker: program.getTypeChecker(), program, ts });
	indexes.set(program, index);

	return index;
}

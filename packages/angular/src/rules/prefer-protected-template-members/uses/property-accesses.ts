import { propertyAccessNames } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";

type AccessName = ts.MemberName | ts.StringLiteralLike;

const byProgram = new WeakMap<ts.TypeChecker, ReadonlyMap<string, readonly AccessName[]>>();

/**
 * The names of the property accesses that the files of the project write,
 * grouped by the name they access. The files are read once per program:
 * the type checker of the context stands for its program.
 */
export function propertyAccesses(context: TemplateContext): ReadonlyMap<string, readonly AccessName[]> {
	let accesses = byProgram.get(context.checker);
	if (accesses === undefined) {
		accesses = readAccesses(context.sourceFiles());
		byProgram.set(context.checker, accesses);
	}

	return accesses;
}

function readAccesses(sourceFiles: readonly ts.SourceFile[]): Map<string, AccessName[]> {
	const accesses = new Map<string, AccessName[]>();

	for (const sourceFile of sourceFiles) {
		for (const name of propertyAccessNames(typescript(), sourceFile)) {
			const named = accesses.get(name.text);

			if (named === undefined) {
				accesses.set(name.text, [name]);
			} else {
				named.push(name);
			}
		}
	}

	return accesses;
}

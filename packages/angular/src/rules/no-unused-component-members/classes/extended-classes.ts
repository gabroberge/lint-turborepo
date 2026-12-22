import { extendedDeclarations } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";

const byProgram = new WeakMap<ts.TypeChecker, ReadonlySet<ts.Declaration>>();

/**
 * The declarations that a class of the project extends, class expressions
 * included. The files are read once per program: the type checker of the
 * context stands for its program.
 */
export function extendedClasses(context: TemplateContext): ReadonlySet<ts.Declaration> {
	let extended = byProgram.get(context.checker);
	if (extended === undefined) {
		extended = readExtended(context.checker, context.sourceFiles());
		byProgram.set(context.checker, extended);
	}

	return extended;
}

function readExtended(checker: ts.TypeChecker, sourceFiles: readonly ts.SourceFile[]): Set<ts.Declaration> {
	const ts = typescript();
	const extended = new Set<ts.Declaration>();

	const visit = (node: ts.Node): void => {
		if (ts.isClassLike(node)) {
			for (const declaration of extendedDeclarations(ts, checker, node)) {
				extended.add(declaration);
			}
		}

		ts.forEachChild(node, visit);
	};

	for (const sourceFile of sourceFiles) {
		visit(sourceFile);
	}

	return extended;
}

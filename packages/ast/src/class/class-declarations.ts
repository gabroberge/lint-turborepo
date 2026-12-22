import type { ClassDeclaration, Node, SourceFile } from "typescript";

import type { TypeScript } from "../typescript";

/** The class declarations of the source file, nested ones included, in the order they are written. */
export function classDeclarations(ts: TypeScript, source: SourceFile): ClassDeclaration[] {
	const declarations: ClassDeclaration[] = [];

	const visit = (node: Node): void => {
		if (ts.isClassDeclaration(node)) {
			declarations.push(node);
		}

		ts.forEachChild(node, visit);
	};

	visit(source);

	return declarations;
}

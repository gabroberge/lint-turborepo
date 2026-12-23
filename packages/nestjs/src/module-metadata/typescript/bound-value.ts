import { constantInitializer, resolvedSymbol } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, Expression, Identifier, Node, Symbol as TsSymbol } from "typescript";

import { isProjectFile } from "./is-project-file";
import type { ProgramReader } from "./program-reader";

/** A class declared in a file of the project. */
export interface BoundClass {
	declaration: ClassDeclaration;
	kind: "class";
}

/** A `const` of a file of the project, with the initializer it holds. */
export interface BoundConstant {
	initializer: Expression;
	kind: "constant";
	name: Identifier;
}

/** Something declared outside the project: in a declaration file or an installed package. */
export interface BoundExternal {
	kind: "external";
	symbol: TsSymbol;
}

export type BoundValue = BoundClass | BoundConstant | BoundExternal | Unbound;

/** Anything else: `let`, a parameter, a function, a member of an object, a name that resolves to nothing. */
export interface Unbound {
	kind: "unknown";
}

/**
 * What a name is bound to, in whichever file declares it: imports,
 * re-exports and barrel files are followed.
 */
export function boundValue(reader: ProgramReader, name: Node): BoundValue {
	const { checker, ts } = reader;
	const symbol = resolvedSymbol(ts, checker, name);
	const declaration = symbol?.valueDeclaration;
	if (symbol === null || declaration === undefined) {
		return { kind: "unknown" };
	}

	if (!isProjectFile(reader, declaration.getSourceFile())) {
		return { kind: "external", symbol };
	}

	if (ts.isClassDeclaration(declaration)) {
		return { declaration, kind: "class" };
	}

	const initializer = constantInitializer(ts, checker, name);
	if (initializer === null || !ts.isVariableDeclaration(declaration) || !ts.isIdentifier(declaration.name)) {
		return { kind: "unknown" };
	}

	return { initializer, kind: "constant", name: declaration.name };
}

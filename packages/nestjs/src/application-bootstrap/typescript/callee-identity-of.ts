import type { TypeScript } from "@gabroberge/typescript-ast";
import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { Declaration, Expression } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import type { CalleeIdentity } from "../model/callee-identity";

const UNKNOWN: CalleeIdentity = { kind: "unknown" };

/**
 * What the callee of a call names, read from a program, through transparent
 * wrappers. A name is a global when nothing declares it, or when only
 * declaration files do, as the typings of Node do for `process`.
 */
export function calleeIdentityOf(reader: ProgramReader, callee: Expression): CalleeIdentity {
	const { checker, ts } = reader;
	const members: string[] = [];
	let current = unwrapExpression(ts, callee);

	while (ts.isPropertyAccessExpression(current)) {
		members.unshift(current.name.text);
		current = unwrapExpression(ts, current.expression);
	}

	if (!ts.isIdentifier(current)) {
		return UNKNOWN;
	}

	const declarations = checker.getSymbolAtLocation(current)?.declarations ?? [];
	if (declarations.every((declaration) => declaration.getSourceFile().isDeclarationFile)) {
		return { kind: "global", members, name: current.text };
	}

	const [declaration] = declarations;
	if (declaration === undefined || declarations.length !== 1) {
		return UNKNOWN;
	}

	return importIdentity(ts, declaration, members);
}

function importIdentity(ts: TypeScript, declaration: Declaration, members: readonly string[]): CalleeIdentity {
	const imported = ts.findAncestor(declaration, ts.isImportDeclaration);
	if (
		imported === undefined ||
		!ts.isStringLiteral(imported.moduleSpecifier) ||
		ts.isTypeOnlyImportOrExportDeclaration(declaration)
	) {
		return UNKNOWN;
	}

	const source = imported.moduleSpecifier.text;

	if (ts.isImportClause(declaration)) {
		return { kind: "import", members: [...members], name: "default", source };
	}

	if (ts.isImportSpecifier(declaration)) {
		const name = (declaration.propertyName ?? declaration.name).text;

		return { kind: "import", members: [...members], name, source };
	}

	const [name, ...rest] = members;
	if (name === undefined) {
		return UNKNOWN;
	}

	return { kind: "import", members: rest, name, source };
}

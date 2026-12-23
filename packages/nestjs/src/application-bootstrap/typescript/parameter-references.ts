import { declarationReferences } from "@gabroberge/typescript-ast";
import type { Identifier, SignatureDeclaration } from "typescript";

import type { ProgramReader } from "../../module-metadata";

/**
 * The identifiers that refer to the parameter of `fn` at `index`, or `null`
 * when that parameter cannot stand for the argument it receives: it is
 * missing, destructured, a rest or a default one, or the function declares
 * `this` as its first parameter.
 */
export function parameterReferences(
	reader: ProgramReader,
	fn: SignatureDeclaration,
	index: number
): Identifier[] | null {
	const { checker, ts } = reader;
	const [first] = fn.parameters;
	if (first?.name.getText() === "this") {
		return null;
	}

	const parameter = fn.parameters[index];
	if (parameter === undefined || !ts.isIdentifier(parameter.name)) {
		return null;
	}

	if (parameter.dotDotDotToken !== undefined || parameter.initializer !== undefined) {
		return null;
	}

	return declarationReferences(ts, checker, [fn.getSourceFile()], parameter.name);
}

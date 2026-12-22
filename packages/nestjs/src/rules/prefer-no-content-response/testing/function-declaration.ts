import type { TypedSource } from "@gabroberge/oxlint-testing";
import ts from "typescript";

/** The top-level function `name` of a typed source. */
export function functionDeclaration(source: TypedSource, name: string): ts.FunctionDeclaration {
	const declaration = source.declarationOf(name);
	if (!ts.isFunctionDeclaration(declaration)) {
		throw new Error(`${name} is not a function`);
	}

	return declaration;
}

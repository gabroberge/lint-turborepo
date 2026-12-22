import type { TypedSource } from "@gabroberge/oxlint-testing";
import ts from "typescript";

/** The name of the type reference that annotates the top-level variable `name` of a typed source. */
export function annotatedName(source: TypedSource, name: string): ts.EntityName {
	const declaration = source.declarationOf(name);
	if (!ts.isVariableDeclaration(declaration) || declaration.type === undefined) {
		throw new Error(`${name} is not an annotated variable`);
	}

	if (!ts.isTypeReferenceNode(declaration.type)) {
		throw new Error(`${name} is not annotated with a type reference`);
	}

	return declaration.type.typeName;
}

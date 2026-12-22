import type { Signature, SignatureDeclaration, TypeAliasDeclaration } from "typescript";

import type { TypeScript } from "../typescript";

/** The type alias whose declaration writes the call signature, or `undefined` when no type alias does. */
export function declaringTypeAlias(ts: TypeScript, signature: Signature): TypeAliasDeclaration | undefined {
	const declaration = signature.getDeclaration() as SignatureDeclaration | undefined;
	if (declaration === undefined) {
		return undefined;
	}

	return ts.findAncestor(declaration, ts.isTypeAliasDeclaration);
}

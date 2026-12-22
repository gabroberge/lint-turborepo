import type { ClassDeclaration } from "typescript";

import { sourceFrom } from "../source/source-from";
import type { TypeScript } from "../typescript";
import { classDeclarationOf } from "./class-declaration-of";

/** The first class declaration of a TypeScript snippet. Throws when the snippet declares none. */
export function classFrom(ts: TypeScript, code: string): ClassDeclaration {
	const declaration = classDeclarationOf(ts, sourceFrom(ts, code));
	if (declaration === null) {
		throw new Error("classFrom: expected a class declaration");
	}

	return declaration;
}

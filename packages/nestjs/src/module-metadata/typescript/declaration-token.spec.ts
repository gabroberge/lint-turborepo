import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../../testing/typed-code";
import { declarationToken } from "./declaration-token";

const source = typedCode("export class Clock {}");

/** The name of the class the source declares. */
function className(): ts.Identifier {
	const declaration = source.declarationOf("Clock");
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error("expected a named class");
	}

	return declaration.name;
}

describe(declarationToken, () => {
	describe("the identity of a declared name", () => {
		it("carries the file and the position of the name", () => {
			expect.assertions(1);

			expect(declarationToken(className())).toStrictEqual({
				file: className().getSourceFile().fileName,
				kind: "declaration",
				name: "Clock",
				start: 13
			});
		});
	});
});

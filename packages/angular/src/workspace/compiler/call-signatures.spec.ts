import type { ExpressionSymbol } from "@angular/compiler-cli";
import { describe, expect, it } from "vitest";

import { fixturesDir } from "../testing/fixtures-dir";
import { angularCompiler } from "./angular-compiler";
import { callSignatures } from "./call-signatures";

/** A symbol whose code is the file at `path`, at position 0. */
function symbolAt(path: string): ExpressionSymbol {
	return { tcbLocation: { isShimFile: true, positionInFile: 0, tcbPath: path } } as ExpressionSymbol;
}

describe(callSignatures, () => {
	it("gives null when the program does not hold the code of the template", () => {
		expect.assertions(1);

		const program = angularCompiler().ts.createProgram([], {});

		expect(callSignatures(program, symbolAt("/missing.ngtypecheck.ts"))).toBeNull();
	});

	it("gives null when the code holds no call at the position of the symbol", () => {
		expect.assertions(1);

		const path = `${fixturesDir}/strict-boolean-template-expressions/component.ts`;
		const program = angularCompiler().ts.createProgram([path], {});

		expect(callSignatures(program, symbolAt(path))).toBeNull();
	});
});

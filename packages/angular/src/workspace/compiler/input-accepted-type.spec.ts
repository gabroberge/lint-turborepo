import type { InputBindingSymbol } from "@angular/compiler-cli";
import { describe, expect, it } from "vitest";

import { fixturesDir } from "../testing/fixtures-dir";
import { angularCompiler } from "./angular-compiler";
import { inputAcceptedType } from "./input-accepted-type";

/** A symbol of an input binding with `count` bindings of the code at `path`. */
function symbolOf(path: string, count: number): InputBindingSymbol {
	const binding = { tcbLocation: { isShimFile: true, positionInFile: 0, tcbPath: path } };

	return { bindings: Array.from({ length: count }, () => binding), kind: 0 } as unknown as InputBindingSymbol;
}

describe(inputAcceptedType, () => {
	const program = angularCompiler().ts.createProgram([], {});

	it("gives null when the program does not hold the code of the template", () => {
		expect.assertions(1);

		expect(inputAcceptedType(program, symbolOf("/missing.ngtypecheck.ts", 1))).toBeNull();
	});

	it("gives null when the code holds no assignment at the position of the binding", () => {
		expect.assertions(1);

		const path = `${fixturesDir}/strict-boolean-template-expressions/component.ts`;
		const held = angularCompiler().ts.createProgram([path], {});

		expect(inputAcceptedType(held, symbolOf(path, 1))).toBeNull();
	});

	it("gives null for a binding that sets no input", () => {
		expect.assertions(1);

		expect(inputAcceptedType(program, symbolOf("/missing.ngtypecheck.ts", 0))).toBeNull();
	});

	it("gives null for a binding that sets the input of several directives", () => {
		expect.assertions(1);

		expect(inputAcceptedType(program, symbolOf("/missing.ngtypecheck.ts", 2))).toBeNull();
	});
});

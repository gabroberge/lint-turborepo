import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { propertyReads } from "../testing/property-reads";
import { variableUseType } from "./variable-use-type";

/** The type of the use of the alias `current`, where the span of its read is `start` to `end`, as TypeScript prints it. */
function useOf(start: number, end: number): string | null {
	const { compiler } = fixtureProgram();
	const block = compiler.getTemplateTypeChecker().getTypeCheckBlock(fixtureClass("narrowed.ts", "Narrowed"));
	if (block === null) {
		throw new Error("Narrowed has no type-check block");
	}

	const program = compiler.getCurrentProgram();
	const type = variableUseType(program, block, start, end);
	if (type === null) {
		return null;
	}

	return program.getTypeChecker().typeToString(type);
}

describe(variableUseType, { timeout: 60_000 }, () => {
	it("gives the type the template narrows a variable to where it uses it", () => {
		expect.assertions(1);

		const nodes = fixtureProgram()
			.compiler.getTemplateTypeChecker()
			.getTemplate(fixtureClass("narrowed.ts", "Narrowed"));
		const read = propertyReads(nodes ?? []).find((candidate) => candidate.name === "current");

		expect(useOf(read?.sourceSpan.start ?? -1, read?.sourceSpan.end ?? -1)).toBe("Model");
	});

	it("gives nothing for a span the template does not use a variable at", () => {
		expect.assertions(1);

		expect(useOf(0, 1)).toBeNull();
	});
});

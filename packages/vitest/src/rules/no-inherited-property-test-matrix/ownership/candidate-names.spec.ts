import { createSourceFile, ScriptKind, ScriptTarget } from "typescript";
import { describe, expect, it } from "vitest";

import { candidateNames } from "./candidate-names";

function namesIn(code: string): string[] {
	return candidateNames(createSourceFile("module.ts", code, ScriptTarget.Latest, true, ScriptKind.TS));
}

describe(candidateNames, () => {
	it("should name a class declaration", () => {
		expect.assertions(1);

		expect(namesIn("class BaseDto {}")).toStrictEqual(["BaseDto"]);
	});

	it("should skip an anonymous default class", () => {
		expect.assertions(1);

		expect(namesIn("export default class {}")).toStrictEqual([]);
	});

	it("should name variables initialized with a class expression, through parentheses", () => {
		expect.assertions(1);

		expect(namesIn("const BaseDto = class {}, RootDto = (class {});\nlet MutableDto = class {};")).toStrictEqual([
			"BaseDto",
			"RootDto",
			"MutableDto"
		]);
	});

	it("should skip variables that are not bound to a class expression", () => {
		expect.assertions(1);

		expect(namesIn("const count = 1;\nconst { BaseDto } = dtos;\nlet pending;")).toStrictEqual([]);
	});

	it("should name default and named imports by their local name", () => {
		expect.assertions(1);

		expect(namesIn('import BaseDto, { RootDto, Other as AliasDto } from "./dtos";')).toStrictEqual([
			"BaseDto",
			"RootDto",
			"AliasDto"
		]);
	});

	it("should skip namespace and side-effect imports", () => {
		expect.assertions(1);

		expect(namesIn('import * as dtos from "./dtos";\nimport "./setup";')).toStrictEqual([]);
	});

	it("should name each binding once, in source order", () => {
		expect.assertions(1);

		expect(
			namesIn(
				'import { BaseDto } from "./dtos";\nclass RootDto {}\nimport { BaseDto as BaseDto } from "./other";'
			)
		).toStrictEqual(["BaseDto", "RootDto"]);
	});
});

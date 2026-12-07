import { createSourceFile, ScriptKind, ScriptTarget } from "typescript";
import { describe, expect, it } from "vitest";

import { bindingCount } from "./binding-count";

function countIn(code: string): number {
	return bindingCount(createSourceFile("module.ts", code, ScriptTarget.Latest, true, ScriptKind.TS), "Dto");
}

describe(bindingCount, () => {
	it.each([
		["a class declaration", "class Dto {}"],
		["a function declaration", "function Dto() {}"],
		["an enum declaration", "enum Dto {}"],
		["an interface declaration", "interface Dto {}"],
		["a type alias", "type Dto = string;"],
		["a variable declaration", "const Dto = 1;"],
		["a destructured binding", "const { Dto } = source;"],
		["a parameter", "function make(Dto: unknown) {}"],
		["a default import", 'import Dto from "./dto";'],
		["an aliased named import", 'import { Base as Dto } from "./dto";'],
		["a namespace import", 'import * as Dto from "./dto";']
	])("should count %s", (_kind, code) => {
		expect.assertions(1);

		expect(countIn(code)).toBe(1);
	});

	it.each([
		["a named import under another local name", 'import { Dto as Base } from "./dto";'],
		["a destructured property bound to another name", "const { Dto: base } = source;"],
		["a class member", "class Service { Dto = 1; Dto2() {} }"],
		["a reference", "new Dto();"]
	])("should not count %s", (_kind, code) => {
		expect.assertions(1);

		expect(countIn(code)).toBe(0);
	});

	it("should count bindings in nested scopes", () => {
		expect.assertions(1);

		expect(countIn("class Dto {}\nfunction make() { const Dto = 1; }")).toBe(2);
	});
});

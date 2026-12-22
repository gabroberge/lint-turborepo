import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { importableDirectives } from "./importable-directives";

/** The importable directive of the fixture program named `name`, if any. */
function importable(name: string): ReturnType<typeof importableDirectives>[number] | undefined {
	return importableDirectives(fixtureProgram()).find((directive) => directive.name === name);
}

describe(importableDirectives, { timeout: 60_000 }, () => {
	it("gives a standalone directive of the program", () => {
		expect.assertions(1);

		expect(importable("Tip")).toMatchObject({ ngModules: [], selector: "[appTip]", standalone: true });
	});

	it("gives a directive of an NgModule with the NgModules that export it, through other NgModules too", () => {
		expect.assertions(1);

		expect(importable("Hint")).toMatchObject({
			ngModules: ["HintModule", "HintsModule"],
			selector: "[appHint]",
			standalone: false
		});
	});

	it("leaves out a directive that its NgModule does not export", () => {
		expect.assertions(1);

		expect(importable("Note")).toBeUndefined();
	});

	it("gives a directive of a package a file of the program imports from, with the NgModule that exports it", () => {
		expect.assertions(1);

		expect(importable("NgClass")).toMatchObject({ ngModules: ["CommonModule"], standalone: true });
	});

	it("leaves out the private API of Angular", () => {
		expect.assertions(1);

		const names = importableDirectives(fixtureProgram()).map((directive) => directive.name);

		expect(names.filter((name) => name.startsWith("ɵ"))).toStrictEqual([]);
	});

	it("reads a program once", () => {
		expect.assertions(1);

		expect(importableDirectives(fixtureProgram())).toBe(importableDirectives(fixtureProgram()));
	});
});

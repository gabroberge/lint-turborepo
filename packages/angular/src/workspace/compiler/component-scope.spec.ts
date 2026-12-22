import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { componentScope } from "./component-scope";

describe(componentScope, { timeout: 60_000 }, () => {
	it.each([
		["a standalone component without schemas", "Tips", []],
		["a standalone component", "Custom", ["custom-elements"]],
		["a component of an NgModule, from the NgModule", "Declared", ["custom-elements"]]
	])("gives the schemas of %s", (_name, component, schemas) => {
		expect.assertions(1);

		expect(componentScope(fixtureProgram(), fixtureClass("directives.ts", component))).toStrictEqual({ schemas });
	});

	it("gives nothing for a component with an import Angular cannot evaluate", () => {
		expect.assertions(1);

		expect(componentScope(fixtureProgram(), fixtureClass("directives.ts", "Poisoned"))).toBeNull();
	});

	it("gives nothing for a class that is no component", () => {
		expect.assertions(1);

		expect(componentScope(fixtureProgram(), fixtureClass("directives.ts", "HintModule"))).toBeNull();
	});
});

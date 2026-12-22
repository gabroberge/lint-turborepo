import { describe, expect, it } from "vitest";

import { componentContext } from "../../../testing/component-context";
import { componentSource } from "../testing/component-source";
import { unusedMembersFixtureDir } from "../testing/fixture-dir";
import { inlineContext } from "../testing/inline-context";
import { isClosedClass } from "./is-closed-class";

const COMPONENT_FILE = `${unusedMembersFixtureDir}/component.ts`;

describe(isClosedClass, { timeout: 60_000 }, () => {
	it("tells a component whose every use the class and its template show", () => {
		expect.assertions(1);

		expect(isClosedClass(inlineContext("{{ total }}", "protected total = 0;"))).toBe(true);
	});

	it.each([
		["that reads this by a variable key", "", "read(key: 'total'): number { return this[key]; }"],
		["whose template does not parse", "@if (total) {", "protected total = 0;"]
	])("does not tell a component %s", (_name, template, member) => {
		expect.assertions(1);

		expect(isClosedClass(inlineContext(template, member))).toBe(false);
	});

	it("does not tell an abstract component", () => {
		expect.assertions(1);

		const code = componentSource("template: ``", "protected total = 0;").replace(
			"export class",
			"export abstract class"
		);

		expect(isClosedClass(componentContext(code, COMPONENT_FILE).context)).toBe(false);
	});

	it("does not tell a component that another class extends", () => {
		expect.assertions(1);

		const code = `${componentSource("template: ``", "protected total = 0;")}\nexport class Wider extends Panel {}`;

		expect(isClosedClass(componentContext(code, COMPONENT_FILE).context)).toBe(false);
	});

	it("does not tell a component whose template file does not exist", () => {
		expect.assertions(1);

		const code = componentSource('templateUrl: "./missing.html"', "protected total = 0;");

		expect(isClosedClass(componentContext(code, COMPONENT_FILE).context)).toBe(false);
	});
});

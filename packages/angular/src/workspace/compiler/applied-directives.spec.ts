import { TmplAstElement } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import type { AppliedDirective } from "./applied-directives";
import { appliedDirectives } from "./applied-directives";

/** The directive named `name` that the `Tips` component applies to the first element of its template. */
function appliedNamed(name: string): AppliedDirective | undefined {
	return appliedToElement(0).find((directive) => directive.declaration.name?.text === name);
}

/** What the `Tips` component of the fixture applies to the element at `index` among those of its template. */
function appliedToElement(index: number): AppliedDirective[] {
	const component = fixtureClass("directives.ts", "Tips");
	const nodes = fixtureProgram().compiler.getTemplateTypeChecker().getTemplate(component) ?? [];
	const element = nodes.filter((node) => node instanceof TmplAstElement)[index];
	if (element === undefined) {
		throw new Error(`The template of Tips has no element at ${String(index)}`);
	}

	return appliedDirectives(fixtureProgram(), component, element);
}

describe(appliedDirectives, { timeout: 60_000 }, () => {
	it("gives the directives whose selector matches the element, and their host directives", () => {
		expect.assertions(1);

		const names = appliedToElement(0).map((directive) => directive.declaration.name?.text ?? "");

		expect(names.toSorted((first, second) => first.localeCompare(second))).toStrictEqual([
			"Hint",
			"Host",
			"NgClass",
			"Tip"
		]);
	});

	it("gives the selector and the inputs of each", () => {
		expect.assertions(2);

		const ngClass = appliedNamed("NgClass");

		expect(ngClass?.selector).toBe("[ngClass]");
		expect(ngClass?.inputs).toContain("ngClass");
	});

	it("gives no input that a host directive does not expose", () => {
		expect.assertions(1);

		expect(appliedNamed("Tip")).toMatchObject({ inputs: [], selector: "[appTip]" });
	});

	it("gives nothing for an element whose selector matches no directive of the component's scope", () => {
		expect.assertions(1);

		expect(appliedToElement(1)).toStrictEqual([]);
	});
});

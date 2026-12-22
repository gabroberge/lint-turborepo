import type { TmplAstNode } from "@angular/compiler";
import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { propertyReads } from "../testing/property-reads";
import { typeOfName } from "../testing/type-of-name";
import type { TemplateContext } from "./template-context";
import { templateContext } from "./template-context";

/** The template Angular compiled for a component of the fixture. */
function compiledTemplate(file: string, component: string): TmplAstNode[] {
	const typeChecker = fixtureProgram().compiler.getTemplateTypeChecker();

	return typeChecker.getTemplate(fixtureClass(file, component)) ?? [];
}

/** The context of a component of the fixture over its compiled template. */
function contextOf(file: string, component: string): TemplateContext {
	return templateContext(fixtureProgram(), fixtureClass(file, component), compiledTemplate(file, component));
}

describe(templateContext, { timeout: 60_000 }, () => {
	it("names the component", () => {
		expect.assertions(1);

		expect(contextOf("card.ts", "Card").component).toBe("Card");
	});

	it("gives the nodes it was given", () => {
		expect.assertions(1);

		const nodes = compiledTemplate("card.ts", "Card");

		expect(templateContext(fixtureProgram(), fixtureClass("card.ts", "Card"), nodes).nodes).toBe(nodes);
	});

	it("gives the type checker of the program that holds the type-checked templates", () => {
		expect.assertions(1);

		const current = fixtureProgram().compiler.getCurrentProgram();

		expect(contextOf("card.ts", "Card").checker).toBe(current.getTypeChecker());
	});

	describe("typeOf", () => {
		it.each([
			["a member of the component", "title", "WritableSignal<string>"],
			["a member of an imported type", "name", "string"],
			["a method of the component", "format", "(value: string) => string"]
		])("gives the type of %s", (_name, name, expected) => {
			expect.assertions(1);

			expect(typeOfName(contextOf("card.ts", "Card"), name)).toBe(expected);
		});

		it("gives each component its own type for the same expression of a shared template", () => {
			expect.assertions(1);

			const types = ["First", "Second"].map((component) =>
				typeOfName(contextOf("shared.ts", component), "title")
			);

			expect(types).toStrictEqual(["WritableSignal<string>", "() => string"]);
		});

		it("gives nothing for a node Angular did not compile for the component", () => {
			expect.assertions(1);

			const [read] = propertyReads(parseTemplate("{{ title }}", "card.html").nodes);

			expect(read === undefined || contextOf("card.ts", "Card").typeOf(read)).toBeNull();
		});
	});
});

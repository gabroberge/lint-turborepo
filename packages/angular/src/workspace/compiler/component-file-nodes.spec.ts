import { TmplAstBoundAttribute, TmplAstBoundEvent, TmplAstElement } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { workspaceFixture } from "../testing/workspace-fixture";
import { componentFileNodes } from "./component-file-nodes";

describe(componentFileNodes, { timeout: 60_000 }, () => {
	it("gives the nodes of the inline template, then the host bindings and listeners", () => {
		expect.assertions(1);

		const nodes = componentFileNodes(fixtureProgram(), fixtureClass("inline.ts", "Inline"));

		expect(nodes?.map((node) => node.constructor)).toStrictEqual([
			TmplAstElement,
			TmplAstBoundAttribute,
			TmplAstBoundEvent
		]);
	});

	it("gives the positions of an inline template as offsets in the component file", () => {
		expect.assertions(1);

		const [paragraph] = componentFileNodes(fixtureProgram(), fixtureClass("inline.ts", "Inline")) ?? [];
		const inline = fixtureProgram().getTsProgram().getSourceFile(`${workspaceFixture}/app/inline.ts`);

		expect(paragraph?.sourceSpan.start.offset).toBe(inline?.text.indexOf("<p>"));
	});

	it("leaves the nodes of a template file to the template file", () => {
		expect.assertions(1);

		expect(componentFileNodes(fixtureProgram(), fixtureClass("card.ts", "Card"))).toStrictEqual([]);
	});

	it("gives nothing for a class that is not a component", () => {
		expect.assertions(1);

		expect(componentFileNodes(fixtureProgram(), fixtureClass("inline.ts", "Plain"))).toBeNull();
	});
});

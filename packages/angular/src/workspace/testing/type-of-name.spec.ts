import { describe, expect, it } from "vitest";

import { angularWorkspace } from "../angular-workspace";
import type { TemplateContext } from "../compiler/template-context";
import { typeOfName } from "./type-of-name";
import { workspaceFixture } from "./workspace-fixture";

/** The context of the fixture's card template, linted with `template`. */
function cardContext(template: string): TemplateContext {
	const [context] = angularWorkspace(0).templateContexts(`${workspaceFixture}/app/card.html`, template);
	if (context === undefined) {
		throw new Error("card.html has no component");
	}

	return context;
}

describe(typeOfName, { timeout: 60_000 }, () => {
	it("prints the type of the first read of the name", () => {
		expect.assertions(1);

		expect(typeOfName(cardContext("{{ title() }}"), "title")).toBe("WritableSignal<string>");
	});

	it("prints any for a name the component does not declare", () => {
		expect.assertions(1);

		expect(typeOfName(cardContext("{{ missing }}"), "missing")).toBe("any");
	});

	it("throws when the template does not read the name", () => {
		expect.assertions(1);

		expect(() => typeOfName(cardContext("<p></p>"), "title")).toThrow("title is not read in the template of Card");
	});
});

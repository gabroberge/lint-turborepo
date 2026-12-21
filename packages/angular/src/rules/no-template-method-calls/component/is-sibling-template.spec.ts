import { stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { ComponentTemplate } from "./component-template";
import { isSiblingTemplate } from "./is-sibling-template";

/** The template file `file`. */
function templateFile(file: string): ComponentTemplate {
	return { file, kind: "external", node: stringLiteral(file), text: "" };
}

describe(isSiblingTemplate, () => {
	it("accepts a template file in the component's directory", () => {
		expect.assertions(1);

		expect(isSiblingTemplate(templateFile("/app/card/card.html"), "/app/card/card.ts")).toBe(true);
	});

	it.each([
		["a parent directory", "/app/card.html"],
		["a child directory", "/app/card/templates/card.html"]
	])("rejects a template file in %s", (_name, file) => {
		expect.assertions(1);

		expect(isSiblingTemplate(templateFile(file), "/app/card/card.ts")).toBe(false);
	});

	it("rejects an inline template", () => {
		expect.assertions(1);

		const template = { kind: "inline", node: stringLiteral(""), start: 0, text: "" } as const;

		expect(isSiblingTemplate(template, "/app/card/card.ts")).toBe(false);
	});
});

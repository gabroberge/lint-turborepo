import { describe, expect, it } from "vitest";

import { withTemplateContext } from "./with-template-context";

const panel = [
	'import { Component } from "@angular/core";',
	'@Component({ selector: "app-panel", template: "<p></p>" })',
	"export class Panel {}"
].join("\n");

describe(withTemplateContext, { timeout: 60_000 }, () => {
	it("gives the context of the component of the project", () => {
		expect.assertions(1);

		expect(withTemplateContext({ "panel.ts": panel }, "Panel", (context) => context.component)).toBe("Panel");
	});

	it("throws for a class that panel.ts does not declare", () => {
		expect.assertions(1);

		expect(() => withTemplateContext({ "panel.ts": panel }, "Missing", () => null)).toThrow(
			"panel.ts does not declare Missing"
		);
	});
});

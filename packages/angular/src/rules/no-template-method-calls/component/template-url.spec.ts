import { stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateUrl } from "./template-url";

describe(templateUrl, () => {
	it("gives the file of an external template", () => {
		expect.assertions(1);

		const template = {
			file: "/app/card.html",
			kind: "external",
			node: stringLiteral("./card.html"),
			text: ""
		} as const;

		expect(templateUrl(template, "/app/card.ts")).toBe("/app/card.html");
	});

	it("gives the component file for an inline template", () => {
		expect.assertions(1);

		const template = { kind: "inline", node: stringLiteral(""), start: 0, text: "" } as const;

		expect(templateUrl(template, "/app/card.ts")).toBe("/app/card.ts");
	});
});

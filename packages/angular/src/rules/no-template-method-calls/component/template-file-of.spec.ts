import { identifier, objectExpression, property, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateFileOf } from "./template-file-of";

describe(templateFileOf, () => {
	it("resolves a static templateUrl from the component file", () => {
		expect.assertions(1);

		const metadata = objectExpression([property(identifier("templateUrl"), stringLiteral("../shared/card.html"))]);

		expect(templateFileOf(metadata, "/app/card/card.ts")).toBe("/app/shared/card.html");
	});

	it.each([
		["an inline template", property(identifier("template"), stringLiteral("<p></p>"))],
		["a templateUrl that is not static", property(identifier("templateUrl"), identifier("url"))]
	])("gives null for %s", (_name, entry) => {
		expect.assertions(1);

		expect(templateFileOf(objectExpression([entry]), "/app/card/card.ts")).toBeNull();
	});
});

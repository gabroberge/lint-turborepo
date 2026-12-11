import {
	callExpression,
	identifier,
	memberExpression,
	numericLiteral,
	objectExpression,
	property,
	spreadElement,
	stringLiteral,
	templateLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sortKey } from "./sort-key";

describe(sortKey, () => {
	it("sorts an identifier by its name", () => {
		expect.assertions(1);

		expect(sortKey(identifier("AsyncPipe"))).toBe("AsyncPipe");
	});

	it("sorts a member access by the identifier it starts from", () => {
		expect.assertions(1);

		expect(sortKey(memberExpression(identifier("Material"), identifier("Button")))).toBe("Material");
	});

	it("sorts a call by the identifier it starts from", () => {
		expect.assertions(1);

		const forRoot = memberExpression(identifier("RouterModule"), identifier("forRoot"));

		expect(sortKey(callExpression(forRoot, [identifier("routes")]))).toBe("RouterModule");
	});

	it("sorts a string by its text", () => {
		expect.assertions(1);

		expect(sortKey(stringLiteral("label: ariaLabel"))).toBe("label: ariaLabel");
	});

	it("sorts a template without expressions by its text", () => {
		expect.assertions(1);

		expect(sortKey(templateLiteral("value", "value"))).toBe("value");
	});

	it("sorts a provider object by its provide token", () => {
		expect.assertions(1);

		const provider = objectExpression([
			property(identifier("useClass"), identifier("ConsoleLogger")),
			property(identifier("provide"), identifier("Logger"))
		]);

		expect(sortKey(provider)).toBe("Logger");
	});

	it.each([
		["a hole", null],
		["a spread", spreadElement(identifier("shared"))],
		["a template with expressions", templateLiteral("Label", "Label", [identifier("prefix")])],
		["a number", numericLiteral(1)],
		["an object without a provide token", objectExpression([property(identifier("useValue"), numericLiteral(1))])]
	])("keeps %s in place", (_case, element) => {
		expect.assertions(1);

		expect(sortKey(element)).toBeNull();
	});
});

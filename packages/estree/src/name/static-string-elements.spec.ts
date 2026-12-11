import { arrayExpression, identifier, spreadElement, stringLiteral, templateLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { staticStringElements } from "./static-string-elements";

describe(staticStringElements, () => {
	it("should pair each element with its static string, in order", () => {
		expect.assertions(1);

		const first = stringLiteral("b");
		const second = templateLiteral("a", "a");

		expect(staticStringElements(arrayExpression([first, second]))).toStrictEqual([
			{ element: first, value: "b" },
			{ element: second, value: "a" }
		]);
	});

	it("should return no elements for an empty array", () => {
		expect.assertions(1);

		expect(staticStringElements(arrayExpression())).toStrictEqual([]);
	});

	it("should reject an element that is not a static string", () => {
		expect.assertions(1);

		expect(staticStringElements(arrayExpression([stringLiteral("a"), identifier("path")]))).toBeNull();
	});

	it("should reject a spread element", () => {
		expect.assertions(1);

		expect(staticStringElements(arrayExpression([spreadElement(identifier("paths"))]))).toBeNull();
	});

	it("should reject a hole", () => {
		expect.assertions(1);

		expect(staticStringElements(arrayExpression([stringLiteral("a"), null]))).toBeNull();
	});
});

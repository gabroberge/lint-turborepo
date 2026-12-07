import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { objectExpression } from "./object-expression";
import { property } from "./property";

describe(objectExpression, () => {
	it("builds an empty object by default", () => {
		expect.assertions(1);

		expect(objectExpression()).toStrictEqual({ properties: [], type: "ObjectExpression" });
	});

	it("keeps the properties", () => {
		expect.assertions(1);

		const entry = property(identifier("a"), identifier("value"));

		expect(objectExpression([entry]).properties).toStrictEqual([entry]);
	});
});

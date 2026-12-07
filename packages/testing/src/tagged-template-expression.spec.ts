import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { taggedTemplateExpression } from "./tagged-template-expression";

describe(taggedTemplateExpression, () => {
	it("tags an empty template", () => {
		expect.assertions(1);

		const tag = identifier("tag");

		expect(taggedTemplateExpression(tag)).toStrictEqual({
			quasi: { expressions: [], quasis: [], type: "TemplateLiteral" },
			tag,
			type: "TaggedTemplateExpression"
		});
	});
});

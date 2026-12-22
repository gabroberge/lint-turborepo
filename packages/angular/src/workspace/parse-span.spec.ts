import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parseSpan } from "./parse-span";

describe(parseSpan, () => {
	it("gives the offsets of the start and the end of a template node", () => {
		expect.assertions(1);

		const [, paragraph] = parseTemplate("<h1></h1><p>Text</p>", "card.html").nodes;

		expect(paragraph === undefined || parseSpan(paragraph.sourceSpan)).toStrictEqual({ end: 20, start: 9 });
	});
});

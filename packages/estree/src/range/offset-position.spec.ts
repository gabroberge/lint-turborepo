import { describe, expect, it } from "vitest";

import { offsetPosition } from "./offset-position";

describe(offsetPosition, () => {
	const text = "<h1>{{ a() }}</h1>\n<p>{{ b() }}</p>";

	it.each([
		["the first character", 0, { column: 1, line: 1 }],
		["an offset on the first line", 7, { column: 8, line: 1 }],
		["the first character of a later line", 19, { column: 1, line: 2 }],
		["an offset on a later line", 25, { column: 7, line: 2 }]
	])("should locate %s", (_name, offset, expected) => {
		expect.assertions(1);

		expect(offsetPosition(text, offset)).toStrictEqual(expected);
	});
});

import { describe, expect, it } from "vitest";

import { assignmentPattern } from "./assignment-pattern";
import { identifier } from "./identifier";
import { numericLiteral } from "./numeric-literal";

describe(assignmentPattern, () => {
	it("builds a binding with its default", () => {
		expect.assertions(1);

		const left = identifier("count");
		const right = numericLiteral(1);

		expect(assignmentPattern(left, right)).toStrictEqual({ left, right, type: "AssignmentPattern" });
	});
});

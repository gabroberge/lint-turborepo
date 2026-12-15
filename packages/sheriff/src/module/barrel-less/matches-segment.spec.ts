import { describe, expect, it } from "vitest";

import { matchesSegment } from "./matches-segment";

describe(matchesSegment, () => {
	it.each([
		["a lone wildcard", "*", "v2.0"],
		["a literal segment", "data", "data"],
		["a wildcard over folder characters", "feat-*", "feat-user_list"]
	])("matches %s", (_, pattern, segment) => {
		expect.assertions(1);

		expect(matchesSegment(pattern, segment)).toBe(true);
	});

	it.each([
		["another literal segment", "data", "domain"],
		["a wildcard over digits", "feat-*", "feat-2"],
		["a wildcard over dots", "feat-*", "feat-a.b"]
	])("does not match %s", (_, pattern, segment) => {
		expect.assertions(1);

		expect(matchesSegment(pattern, segment)).toBe(false);
	});
});

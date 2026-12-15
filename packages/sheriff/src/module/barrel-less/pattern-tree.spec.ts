import { describe, expect, it } from "vitest";

import { patternTree } from "./pattern-tree";

describe(patternTree, () => {
	it("groups patterns by segment, ending each with an empty subtree", () => {
		expect.assertions(1);

		expect(patternTree(["src/*/data", "src/*/feat-*", "libs/*"])).toStrictEqual({
			libs: { "*": {} },
			src: { "*": { data: {}, "feat-*": {} } }
		});
	});

	it("marks a pattern that is also the parent of another with an empty segment", () => {
		expect.assertions(1);

		expect(patternTree(["src", "src/*"])).toStrictEqual({ src: { "": {}, "*": {} } });
	});
});

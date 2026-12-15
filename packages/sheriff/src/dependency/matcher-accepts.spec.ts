import { describe, expect, it } from "vitest";

import type { DependencyCheckContext, RuleMatcherContext } from "../config";
import { matcherAccepts } from "./matcher-accepts";

describe(matcherAccepts, () => {
	const context: DependencyCheckContext = {
		fromFilePath: "/root/src/a/main.ts",
		fromModulePath: "/root/src/a",
		toFilePath: "/root/src/b",
		toModulePath: "/root/src/b"
	};

	it("matches a wildcard against the imported tag", () => {
		expect.assertions(2);

		expect(matcherAccepts("domain:*", "root", "domain:billing", context)).toBe(true);
		expect(matcherAccepts("domain:*", "root", "type:ui", context)).toBe(false);
	});

	it("calls a function with both tags and the paths", () => {
		expect.assertions(2);

		let received: RuleMatcherContext | undefined = undefined;

		expect(
			matcherAccepts(
				(matcherContext) => {
					received = matcherContext;

					return true;
				},
				"a",
				"b",
				context
			)
		).toBe(true);
		expect(received).toStrictEqual({ ...context, from: "a", to: "b" });
	});

	it("accepts nothing for null", () => {
		expect.assertions(1);

		expect(matcherAccepts(null, "root", "root", context)).toBe(false);
	});
});

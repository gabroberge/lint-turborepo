import { describe, expect, it } from "vitest";

import { matchMatcher } from "./match-matcher";

describe(matchMatcher, () => {
	describe("regular expression matcher", () => {
		it("matches one whole segment and exposes its groups", () => {
			expect.assertions(2);

			const { context, matches, span } = matchMatcher("/^feat-(.+)$/", ["feat-pay", "ui"], {});

			expect({ matches, segment: context.segment, span }).toStrictEqual({
				matches: true,
				segment: "feat-pay",
				span: 1
			});
			expect(context.regexMatch?.[1]).toBe("pay");
		});

		it("does not match a segment it only partly covers", () => {
			expect.assertions(1);

			expect(matchMatcher("/feat/", ["feat-pay"], {}).matches).toBe(false);
		});
	});

	describe("literal matcher", () => {
		it("matches as many segments as it has", () => {
			expect.assertions(1);

			expect(matchMatcher("src/billing", ["src", "billing", "pay"], {})).toStrictEqual({
				context: { segment: "src" },
				matches: true,
				span: 2
			});
		});

		it("does not match a longer matcher than the path", () => {
			expect.assertions(1);

			expect(matchMatcher("src/billing", ["src"], {}).matches).toBe(false);
		});
	});

	describe("placeholder matcher", () => {
		it("captures the placeholders", () => {
			expect.assertions(2);

			const placeholders: Record<string, string> = {};

			expect(matchMatcher("src/<domain>", ["src", "billing"], placeholders).matches).toBe(true);
			expect(placeholders).toStrictEqual({ domain: "billing" });
		});
	});
});

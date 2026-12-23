import { describe, expect, it } from "vitest";

import type { Reach } from "../model/reach";
import { reachOfAny } from "./reach-of-any";

const ALWAYS: Reach = { kind: "always" };
const CONDITIONAL: Reach = { kind: "conditional" };
const AFTER_EXIT: Reach = { kind: "after-exit" };

/** The branch `index` of a chain of `count` branches that starts at `statement`. */
function branch(statement: number, index: number, count: number): Reach {
	return { count, index, kind: "branch", statement };
}

describe(reachOfAny, () => {
	describe("when there is nothing", () => {
		it("never runs", () => {
			expect.assertions(1);

			expect(reachOfAny([])).toBe("never");
		});
	});

	describe("when one always runs", () => {
		it("always runs, whatever the others", () => {
			expect.assertions(1);

			expect(reachOfAny([CONDITIONAL, AFTER_EXIT, ALWAYS])).toBe("always");
		});
	});

	describe("when each is in a branch of a chain", () => {
		it("always runs when every branch of a chain of two holds one", () => {
			expect.assertions(1);

			expect(reachOfAny([branch(10, 0, 2), branch(10, 1, 2)])).toBe("always");
		});

		it("always runs when every branch of a chain of three holds one", () => {
			expect.assertions(1);

			expect(reachOfAny([branch(10, 2, 3), branch(10, 0, 3), branch(10, 1, 3)])).toBe("always");
		});

		it("is conditional when a branch holds none", () => {
			expect.assertions(1);

			expect(reachOfAny([branch(10, 0, 3), branch(10, 1, 3)])).toBe("conditional");
		});

		it("is conditional when the same branch holds two", () => {
			expect.assertions(1);

			expect(reachOfAny([branch(10, 0, 2), branch(10, 0, 2)])).toBe("conditional");
		});

		it("is conditional when the branches belong to two chains", () => {
			expect.assertions(1);

			expect(reachOfAny([branch(10, 0, 2), branch(40, 1, 2)])).toBe("conditional");
		});
	});

	describe("when none always runs", () => {
		it("is conditional when each is under a condition", () => {
			expect.assertions(1);

			expect(reachOfAny([CONDITIONAL, CONDITIONAL])).toBe("conditional");
		});

		it("comes after an exit when one does", () => {
			expect.assertions(1);

			expect(reachOfAny([CONDITIONAL, AFTER_EXIT])).toBe("after-exit");
		});
	});
});

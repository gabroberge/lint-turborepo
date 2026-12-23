import { describe, expect, it } from "vitest";

import type { Reach } from "../model/reach";
import { combinedReach } from "./combined-reach";

const ALWAYS: Reach = { kind: "always" };
const CONDITIONAL: Reach = { kind: "conditional" };
const AFTER_EXIT: Reach = { kind: "after-exit" };
const FIRST_BRANCH: Reach = { count: 2, index: 0, kind: "branch", statement: 10 };
const SECOND_BRANCH: Reach = { count: 2, index: 1, kind: "branch", statement: 10 };

describe(combinedReach, () => {
	describe("when nothing stands in the way", () => {
		it("always runs without any step", () => {
			expect.assertions(1);

			expect(combinedReach([])).toStrictEqual(ALWAYS);
		});

		it("always runs through steps that always run", () => {
			expect.assertions(1);

			expect(combinedReach([ALWAYS, ALWAYS])).toStrictEqual(ALWAYS);
		});
	});

	describe("when one step is a branch of a chain", () => {
		it("keeps the branch", () => {
			expect.assertions(1);

			expect(combinedReach([ALWAYS, FIRST_BRANCH, ALWAYS])).toStrictEqual(FIRST_BRANCH);
		});

		it("gives way to an exit on the way", () => {
			expect.assertions(1);

			expect(combinedReach([FIRST_BRANCH, AFTER_EXIT])).toStrictEqual(AFTER_EXIT);
		});
	});

	describe("when a condition is on the way", () => {
		it.each([
			["a conditional step", [ALWAYS, CONDITIONAL]],
			["a conditional step after an exit", [AFTER_EXIT, CONDITIONAL]],
			["a conditional step in a branch", [FIRST_BRANCH, CONDITIONAL]],
			["two branches", [FIRST_BRANCH, SECOND_BRANCH]]
		])("is conditional for %s", (_, reaches) => {
			expect.assertions(1);

			expect(combinedReach(reaches)).toStrictEqual(CONDITIONAL);
		});
	});

	describe("when a statement on the way may exit first", () => {
		it("comes after an exit", () => {
			expect.assertions(1);

			expect(combinedReach([ALWAYS, AFTER_EXIT])).toStrictEqual(AFTER_EXIT);
		});
	});
});

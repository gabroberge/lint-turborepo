import { emptyStatement } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { ClassifiedChild } from "../child/classify-child";
import { compareChildren } from "./compare-children";

const statement = emptyStatement();
const setup: ClassifiedChild = { kind: "setup", statement };
const when: ClassifiedChild = { kind: "when", statement };

function property(title: string): ClassifiedChild {
	return { kind: "property", statement, title };
}

describe(compareChildren, () => {
	describe("when the children are of different kinds", () => {
		it.each([
			{ after: when, before: setup, name: "setup before a when describe" },
			{ after: property("name"), before: setup, name: "setup before a property describe" },
			{ after: property("name"), before: when, name: "a when describe before a property describe" }
		])("orders $name", ({ after, before }) => {
			expect.assertions(2);

			expect(compareChildren(before, after)).toBeLessThan(0);
			expect(compareChildren(after, before)).toBeGreaterThan(0);
		});
	});

	describe("when both children are property describes", () => {
		it.each([
			{ after: "page", before: "name" },
			{ after: "Router", before: "api" }
		])("orders $before before $after, in English collation", ({ after, before }) => {
			expect.assertions(2);

			expect(compareChildren(property(before), property(after))).toBeLessThan(0);
			expect(compareChildren(property(after), property(before))).toBeGreaterThan(0);
		});

		it("compares a title equal to itself", () => {
			expect.assertions(1);

			expect(compareChildren(property("name"), property("name"))).toBe(0);
		});
	});

	describe("when both children are of the same kind other than property", () => {
		it.each([
			{ child: setup, name: "setup statements" },
			{ child: when, name: "when describes" }
		])("compares two $name equal", ({ child }) => {
			expect.assertions(1);

			expect(compareChildren(child, { ...child })).toBe(0);
		});
	});
});

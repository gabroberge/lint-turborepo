import { emptyStatement } from "@gabroberge/oxlint-testing";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import type { ClassifiedChild } from "../child/classify-child";
import { compareChildren } from "./compare-children";

const statement = emptyStatement();
const setup: ClassifiedChild = { kind: "setup", statement };
const when: ClassifiedChild = { kind: "when", statement };

function property(title: string): ClassifiedChild {
	return { kind: "property", statement, title };
}

const SORT_TITLES = [
	"const [moduleUrl, ...titles] = process.argv.slice(1);",
	"const { compareChildren } = await import(moduleUrl);",
	'const children = titles.map((title) => ({ kind: "property", title }));',
	"console.log(JSON.stringify(children.toSorted(compareChildren).map((child) => child.title)));"
].join("\n");

/**
 * The titles as `compareChildren` sorts them in a process of its own whose
 * default locale is `locale`, which the running process cannot change for
 * itself.
 */
function sortedUnderLocale(locale: string, titles: readonly string[]): unknown {
	const moduleUrl = new URL("compare-children.ts", import.meta.url).href;
	const run = spawnSync("node", ["--input-type=module", "--eval", SORT_TITLES, moduleUrl, ...titles], {
		encoding: "utf8",
		env: { ...process.env, LC_ALL: locale }
	});

	return JSON.parse(run.stdout);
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
			{ after: "Router", before: "api" },
			{ after: "Name", before: "name" }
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

	describe("when the default locale collates letters in another order than English", () => {
		it.each([
			{ locale: "lt_LT.UTF-8", sorted: ["i", "j", "y"], titles: ["j", "y", "i"] },
			{ locale: "et_EE.UTF-8", sorted: ["s", "t", "z"], titles: ["t", "z", "s"] }
		])(
			"still sorts $titles in English collation under $locale",
			{ timeout: 30_000 },
			({ locale, sorted, titles }) => {
				expect.assertions(1);

				expect(sortedUnderLocale(locale, titles)).toStrictEqual(sorted);
			}
		);
	});
});

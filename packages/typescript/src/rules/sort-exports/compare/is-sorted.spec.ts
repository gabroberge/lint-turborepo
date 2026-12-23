import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { groupOf } from "../testing/group-of";
import { parse } from "../testing/parse";
import { isSorted } from "./is-sorted";

describe(isSorted, () => {
	it("accepts a group of one statement", () => {
		expect.assertions(1);

		const group = groupOf(parse('export { zed } from "./z";').body);

		expect(isSorted(group)).toBe(true);
	});

	it("accepts statements in ascending order", () => {
		expect.assertions(1);

		const group = groupOf(
			parse(lines('export { a } from "./a";', 'export { b } from "./b";', 'export { c } from "./c";')).body
		);

		expect(isSorted(group)).toBe(true);
	});

	it("accepts neighbours that compare equal", () => {
		expect.assertions(1);

		const group = groupOf(parse(lines('export { a } from "./m";', 'export { a } from "./m";')).body);

		expect(isSorted(group)).toBe(true);
	});

	it("rejects a first pair out of order", () => {
		expect.assertions(1);

		const group = groupOf(
			parse(lines('export { b } from "./b";', 'export { a } from "./a";', 'export { c } from "./c";')).body
		);

		expect(isSorted(group)).toBe(false);
	});

	it("rejects a last pair out of order", () => {
		expect.assertions(1);

		const group = groupOf(
			parse(lines('export { a } from "./a";', 'export { c } from "./c";', 'export { b } from "./b";')).body
		);

		expect(isSorted(group)).toBe(false);
	});

	it("rejects a type export placed before a value export of the same module", () => {
		expect.assertions(1);

		const group = groupOf(parse(lines('export type { a } from "./m";', 'export { b } from "./m";')).body);

		expect(isSorted(group)).toBe(false);
	});
});

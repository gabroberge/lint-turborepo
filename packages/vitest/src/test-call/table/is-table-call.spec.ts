import { describe, expect, it } from "vitest";

import { array } from "../testing/array";
import { call } from "../testing/call";
import { computedMember } from "../testing/computed-member";
import { identifier } from "../testing/identifier";
import { member } from "../testing/member";
import { numeric } from "../testing/numeric";
import { taggedTemplate } from "../testing/tagged-template";
import { isTableCall } from "./is-table-call";

const table = array(numeric(1), numeric(2));

describe(isTableCall, () => {
	describe("when the call takes a table", () => {
		it.each([
			["it.each", member(identifier("it"), "each")],
			["it.for", member(identifier("it"), "for")],
			["test.each", member(identifier("test"), "each")],
			["test.for", member(identifier("test"), "for")],
			["describe.each", member(identifier("describe"), "each")],
			["describe.for", member(identifier("describe"), "for")],
			["it.only.each", member(member(identifier("it"), "only"), "each")],
			["test.concurrent.for", member(member(identifier("test"), "concurrent"), "for")],
			["describe.skip.each", member(member(identifier("describe"), "skip"), "each")],
			[
				"it.skipIf(condition).each",
				member(call(member(identifier("it"), "skipIf"), identifier("condition")), "each")
			],
			[
				"describe.runIf(condition).for",
				member(call(member(identifier("describe"), "runIf"), identifier("condition")), "for")
			]
		])("returns true for %s", (_, callee) => {
			expect.assertions(1);

			expect(isTableCall(call(callee, table))).toBe(true);
		});
	});

	describe("when the call does not take a table", () => {
		it.each([
			["a plain it", identifier("it")],
			["it.skip", member(identifier("it"), "skip")],
			["it.skipIf", member(identifier("it"), "skipIf")],
			["the call that receives the title", call(member(identifier("it"), "each"), table)],
			["a tagged template table", taggedTemplate(member(identifier("it"), "each"))],
			["a computed each access", computedMember(identifier("it"), "each")],
			["an unknown object", member(identifier("cases"), "each")],
			["a non-test method named for", member(identifier("rows"), "for")]
		])("returns false for %s", (_, callee) => {
			expect.assertions(1);

			expect(isTableCall(call(callee, table))).toBe(false);
		});
	});
});

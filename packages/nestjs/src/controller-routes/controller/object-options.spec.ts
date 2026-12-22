import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { OptionsSummary } from "../testing/options-summary";
import { optionsSummary } from "../testing/options-summary";
import { objectOptions } from "./object-options";

/** The options the object assigned to `options` in `code` declares. */
function options(...code: string[]): OptionsSummary | undefined {
	const [found] = visitCode<OptionsSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.right.type === "ObjectExpression") {
				collect(optionsSummary(context.sourceCode, objectOptions(context.sourceCode, node.right)));
			}
		}
	}));

	return found;
}

describe(objectOptions, () => {
	describe("when the object declares a path", () => {
		it("returns the path as the prefix", () => {
			expect.assertions(1);

			expect(options('options = { path: "users" };')).toStrictEqual({ prefixes: ["users"], version: null });
		});

		it("returns one prefix per element of a path array", () => {
			expect.assertions(1);

			expect(options('options = { path: ["users", "members"] };')).toStrictEqual({
				prefixes: ["users", "members"],
				version: null
			});
		});

		it("marks a path that cannot be read unresolved", () => {
			expect.assertions(1);

			expect(options('options = { path: usersPath(), version: "1" };')).toStrictEqual({
				prefixes: [{ unresolved: "usersPath()" }],
				version: { kind: "resolved", values: ["1"] }
			});
		});
	});

	describe("when the object declares no path", () => {
		it("returns the root prefix", () => {
			expect.assertions(1);

			expect(options('options = { host: "admin.example.com" };')).toStrictEqual({
				prefixes: [""],
				version: null
			});
		});
	});

	describe("when the object declares a version", () => {
		it("returns a literal version", () => {
			expect.assertions(1);

			expect(options('options = { path: "users", version: ["1", "2"], host: "example.com" };')).toStrictEqual({
				prefixes: ["users"],
				version: { kind: "resolved", values: ["1", "2"] }
			});
		});

		it("marks a version that is not a literal unresolved", () => {
			expect.assertions(1);

			expect(options('options = { path: "users", version: VERSION_NEUTRAL };')).toStrictEqual({
				prefixes: ["users"],
				version: { kind: "unresolved" }
			});
		});
	});

	describe("when the object has a property that cannot be read", () => {
		it.each([
			["a spread", '{ path: "users", ...shared }'],
			["a computed key", '{ [key]: "users" }']
		])("marks the prefix and the version unresolved for %s", (_, object) => {
			expect.assertions(1);

			expect(options(`options = ${object};`)).toStrictEqual({
				prefixes: [{ unresolved: object }],
				version: { kind: "unresolved" }
			});
		});
	});
});

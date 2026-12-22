import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { OptionsSummary } from "../testing/options-summary";
import { optionsSummary } from "../testing/options-summary";
import { declaredOptions } from "./declared-options";

/** The options the arguments of the `Controller(…)` call of `code` declare. */
function options(...code: string[]): OptionsSummary | undefined {
	const [found] = visitCode<OptionsSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "Identifier" && node.callee.name === "Controller") {
				collect(optionsSummary(context.sourceCode, declaredOptions(context.sourceCode, node.arguments)));
			}
		}
	}));

	return found;
}

describe(declaredOptions, () => {
	describe("when the decorator has no argument", () => {
		it("returns the root prefix and no version", () => {
			expect.assertions(1);

			expect(options("Controller();")).toStrictEqual({ prefixes: [""], version: null });
		});
	});

	describe("when the argument is a path", () => {
		it("returns the path as the prefix", () => {
			expect.assertions(1);

			expect(options('Controller("users");')).toStrictEqual({ prefixes: ["users"], version: null });
		});

		it("resolves a constant of the file", () => {
			expect.assertions(1);

			expect(options('const USERS = "users";', "Controller(USERS);")).toStrictEqual({
				prefixes: ["users"],
				version: null
			});
		});
	});

	describe("when the argument is an array of paths", () => {
		it("returns one prefix per element", () => {
			expect.assertions(1);

			expect(options('Controller(["users", "members"]);')).toStrictEqual({
				prefixes: ["users", "members"],
				version: null
			});
		});

		it("marks an element that cannot be read and declares no version", () => {
			expect.assertions(1);

			expect(options('Controller(["users", membersPath()]);')).toStrictEqual({
				prefixes: ["users", { unresolved: "membersPath()" }],
				version: null
			});
		});
	});

	describe("when the argument is an options object", () => {
		it("returns its path and version", () => {
			expect.assertions(1);

			expect(options('Controller({ path: "users", version: "1" } satisfies ControllerOptions);')).toStrictEqual({
				prefixes: ["users"],
				version: { kind: "resolved", values: ["1"] }
			});
		});
	});

	describe("when the argument cannot be read", () => {
		it.each([
			["a name that is not a constant string", "Controller(options);", "options"],
			["a function call", "Controller(usersOptions());", "usersOptions()"],
			["a spread", "Controller(...args);", "args"]
		])("marks the prefix and the version unresolved for %s", (_, code, text) => {
			expect.assertions(1);

			expect(options(code)).toStrictEqual({ prefixes: [{ unresolved: text }], version: { kind: "unresolved" } });
		});
	});
});

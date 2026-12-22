import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { PathSummary } from "../testing/path-summary";
import { pathSummary } from "../testing/path-summary";
import type { RoutePath } from "./route-path";
import { routePaths } from "./route-paths";

/** The paths the first argument of the `route(…)` call of `code` declares. */
function paths(...code: string[]): PathSummary[] {
	return visitCode<PathSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type !== "Identifier" || node.callee.name !== "route") {
				return;
			}

			for (const path of routePaths(context.sourceCode, node.arguments[0])) {
				collect(pathSummary(context.sourceCode, path));
			}
		}
	}));
}

describe(routePaths, () => {
	describe("when the argument is missing", () => {
		it("returns the root, without a node", () => {
			expect.assertions(1);

			const found = visitCode<RoutePath[]>(lines("route();"), "users.controller.ts", (context, collect) => ({
				CallExpression(node) {
					collect(routePaths(context.sourceCode, node.arguments[0]));
				}
			}));

			expect(found).toStrictEqual([[{ kind: "resolved", node: null, segments: [], value: "" }]]);
		});
	});

	describe("when the argument is one path", () => {
		it("returns a resolved path for a constant string", () => {
			expect.assertions(1);

			expect(paths('route("users");')).toStrictEqual(["users"]);
		});

		it("returns an unresolved path for anything else", () => {
			expect.assertions(1);

			expect(paths("route(usersPath());")).toStrictEqual([{ unresolved: "usersPath()" }]);
		});
	});

	describe("when the argument is an array literal", () => {
		it("returns one path per element", () => {
			expect.assertions(1);

			expect(paths('route(["users", usersPath()]);')).toStrictEqual(["users", { unresolved: "usersPath()" }]);
		});

		it("reads the array behind a transparent wrapper", () => {
			expect.assertions(1);

			expect(paths('route(["users", "teams"] as const);')).toStrictEqual(["users", "teams"]);
		});
	});

	describe("when the argument is a constant that holds an array", () => {
		it("returns an unresolved path", () => {
			expect.assertions(1);

			expect(paths('const PATHS = ["users"];', "route(PATHS);")).toStrictEqual([{ unresolved: "PATHS" }]);
		});
	});

	describe("when the argument is spread", () => {
		it("returns an unresolved path on the spread value", () => {
			expect.assertions(1);

			expect(paths("route(...args);")).toStrictEqual([{ unresolved: "args" }]);
		});
	});
});

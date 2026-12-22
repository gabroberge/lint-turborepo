import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { PathSummary } from "../testing/path-summary";
import { pathSummary } from "../testing/path-summary";
import { expressionPath } from "./expression-path";
import type { RoutePath } from "./route-path";

interface ReadPath {
	expression: ESTree.Expression;
	path: RoutePath;
}

/** The path of the expression of each `path = …` assignment of `code`, in source order. */
function paths(...code: string[]): PathSummary[] {
	return visitCode<PathSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		AssignmentExpression(node) {
			collect(pathSummary(context.sourceCode, expressionPath(context.sourceCode, node.right)));
		}
	}));
}

describe(expressionPath, () => {
	describe("when the expression is a constant string of the file", () => {
		it.each([
			["a string literal", ['path = "users/:id";']],
			["a template literal without expressions", ["path = `users/:id`;"]],
			["a const", ['const USER = "users/:id";', "path = USER;"]],
			["a template literal of consts", ['const USERS = "users";', "path = `${USERS}/:id`;"]],
			["a concatenation of consts", ['const USERS = "users";', 'path = USERS + "/:id";']]
		])("resolves %s", (_, code) => {
			expect.assertions(1);

			expect(paths(...code)).toStrictEqual(["users/:id"]);
		});

		it("keeps the expression and the segments of the path", () => {
			expect.assertions(1);

			const [found] = visitCode<ReadPath>(
				lines('const USERS = "users";', "path = `${USERS}/:id`;"),
				"users.controller.ts",
				(context, collect) => ({
					AssignmentExpression(node) {
						collect({ expression: node.right, path: expressionPath(context.sourceCode, node.right) });
					}
				})
			);

			expect(found?.path).toStrictEqual({
				kind: "resolved",
				node: found?.expression,
				segments: [
					{ kind: "literal", value: "users" },
					{ kind: "param", value: "id" }
				],
				value: "users/:id"
			});
		});
	});

	describe("when the expression cannot be read from the file", () => {
		it.each([
			["an imported constant", ['import { USERS } from "./paths";', "path = USERS;"], "USERS"],
			["an enum member", ['enum Path { Users = "users" }', "path = Path.Users;"], "Path.Users"],
			["a function call", ["path = usersPath();"], "usersPath()"],
			[
				"a template literal of an import",
				['import { ID } from "./paths";', "path = `users/${ID}`;"],
				"`users/${ID}`"
			],
			["a let", ['let users = "users";', "path = users;"], "users"]
		])("marks %s unresolved", (_, code, text) => {
			expect.assertions(1);

			expect(paths(...code)).toStrictEqual([{ unresolved: text }]);
		});

		it("marks a parameter unresolved", () => {
			expect.assertions(1);

			const found = paths("function register(users: string): void {", "\tpath = users;", "}");

			expect(found).toStrictEqual([{ unresolved: "users" }]);
		});
	});
});

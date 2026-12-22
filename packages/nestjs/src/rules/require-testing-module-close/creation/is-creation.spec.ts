import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isCreation } from "./is-creation";

const IMPORT = 'import { Test } from "@nestjs/testing";';

/** Whether the call each `probe = …;` of `code` assigns is a creation under `createAliases`, in source order. */
function creations(createAliases: string[], ...code: string[]): boolean[] {
	const aliases = new Set(createAliases);

	return visitCode<boolean>(lines(IMPORT, ...code), "users.service.spec.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type === "Identifier" && node.left.name === "probe" && node.right.type === "CallExpression") {
				collect(isCreation(context.sourceCode, node.right, aliases));
			}
		}
	}));
}

describe(isCreation, () => {
	describe("when the call compiles a testing module", () => {
		it("returns true without an alias", () => {
			expect.assertions(1);

			expect(creations([], "probe = Test.createTestingModule({}).compile();")).toStrictEqual([true]);
		});
	});

	describe("when the call is made by a name listed in createAliases", () => {
		it.each([
			["a function", "probe = createApp();"],
			["a method", "probe = TestApp.createApp({ database });"]
		])("returns true for %s", (_, code) => {
			expect.assertions(1);

			expect(creations(["createApp"], code)).toStrictEqual([true]);
		});
	});

	describe("when the call is neither", () => {
		it.each([
			["a helper that is not listed", "probe = bootstrap();"],
			["a testing module that is not compiled", "probe = Test.createTestingModule({});"],
			["the result of a call on the alias", "probe = createApp.bind(helpers)();"]
		])("returns false for %s", (_, code) => {
			expect.assertions(1);

			expect(creations(["createApp"], code)).toStrictEqual([false]);
		});
	});
});

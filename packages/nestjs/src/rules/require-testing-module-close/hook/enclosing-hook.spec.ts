import { lines, unsetRootParent, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { Hook } from "./enclosing-hook";
import { enclosingHook } from "./enclosing-hook";

/** The hook around each `probe` of `code`, in source order. */
function hooks(...code: string[]): (Hook | null)[] {
	return visitCode<Hook | null>(lines(...code), "users.service.spec.ts", (_, collect) => ({
		Identifier(node) {
			if (node.name === "probe") {
				collect(enclosingHook(node));
			}
		}
	}));
}

describe(enclosingHook, () => {
	describe("when the node is in the callback of a hook", () => {
		it.each([["afterAll"], ["afterEach"], ["beforeAll"], ["beforeEach"]] as const)("returns %s", (hook) => {
			expect.assertions(1);

			expect(hooks(`${hook}(async () => {`, "\tawait probe.close();", "});")).toStrictEqual([hook]);
		});

		it("returns the hook around a nested function", () => {
			expect.assertions(1);

			const code = ["beforeEach(() => {", "\tconst create = () => probe;", "});"];

			expect(hooks(...code)).toStrictEqual(["beforeEach"]);
		});

		it("returns a hook called as a method", () => {
			expect.assertions(1);

			expect(hooks("test.afterAll(() => probe.close());")).toStrictEqual(["afterAll"]);
		});
	});

	describe("when no hook contains the node", () => {
		it.each([
			["a test", ['it("finds a user", () => {', "\tprobe.get(UsersService);", "});"]],
			["a suite", ['describe("UsersService", () => {', "\tprobe.get(UsersService);", "});"]],
			["the top of the file", ["probe.get(UsersService);"]],
			["a function declared beside the hooks", ["function teardown() {", "\treturn probe.close();", "}"]]
		])("returns null for a node in %s", (_, code) => {
			expect.assertions(1);

			expect(hooks(...code)).toStrictEqual([null]);
		});

		it("returns null under a root whose parent is undefined", () => {
			expect.assertions(1);

			const found = visitCode<Hook | null>("probe.get(UsersService);", "users.service.spec.ts", (_, collect) => ({
				Identifier(node) {
					if (node.name === "probe") {
						collect(enclosingHook(unsetRootParent(node)));
					}
				}
			}));

			expect(found).toStrictEqual([null]);
		});
	});
});

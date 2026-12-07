import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { callsInChain } from "./calls-in-chain";

function awaited(argument: ESTree.Expression): ESTree.AwaitExpression {
	return { argument, type: "AwaitExpression" } as ESTree.AwaitExpression;
}

function call(callee: ESTree.Expression): ESTree.CallExpression {
	return { arguments: [], callee, optional: false, type: "CallExpression" } as unknown as ESTree.CallExpression;
}

function identifier(name: string): ESTree.IdentifierReference {
	return { name, type: "Identifier" } as ESTree.IdentifierReference;
}

function member(object: ESTree.Expression, property: string): ESTree.MemberExpression {
	return {
		computed: false,
		object,
		optional: false,
		property: identifier(property),
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}

describe(callsInChain, () => {
	it("should list the calls of a chain from the outermost", () => {
		expect.assertions(1);

		const spyOn = call(member(identifier("vi"), "spyOn"));
		const configure = call(member(spyOn, "mockReturnValue"));

		expect(callsInChain(configure)).toStrictEqual([configure, spyOn]);
	});

	it("should stop at a member object that is not a call", () => {
		expect.assertions(1);

		const configure = call(member(member(identifier("service"), "run"), "mockReset"));

		expect(callsInChain(configure)).toStrictEqual([configure]);
	});

	it("should stop at a call whose callee is not a member", () => {
		expect.assertions(1);

		const plain = call(identifier("run"));

		expect(callsInChain(plain)).toStrictEqual([plain]);
	});

	it("should walk through await", () => {
		expect.assertions(1);

		const inner = call(member(identifier("service"), "load"));
		const outer = call(member(awaited(inner), "then"));

		expect(callsInChain(awaited(outer))).toStrictEqual([outer, inner]);
	});

	it("should return nothing for an expression that is not a call", () => {
		expect.assertions(1);

		expect(callsInChain(identifier("service"))).toStrictEqual([]);
	});
});

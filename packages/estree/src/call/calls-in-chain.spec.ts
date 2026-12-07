import { awaitExpression, callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { callsInChain } from "./calls-in-chain";

describe(callsInChain, () => {
	it("should list the calls of a chain from the outermost", () => {
		expect.assertions(1);

		const spyOn = callExpression(memberExpression(identifier("vi"), identifier("spyOn")));
		const configure = callExpression(memberExpression(spyOn, identifier("mockReturnValue")));

		expect(callsInChain(configure)).toStrictEqual([configure, spyOn]);
	});

	it("should stop at a member object that is not a call", () => {
		expect.assertions(1);

		const run = memberExpression(identifier("service"), identifier("run"));
		const configure = callExpression(memberExpression(run, identifier("mockReset")));

		expect(callsInChain(configure)).toStrictEqual([configure]);
	});

	it("should stop at a call whose callee is not a member", () => {
		expect.assertions(1);

		const plain = callExpression(identifier("run"));

		expect(callsInChain(plain)).toStrictEqual([plain]);
	});

	it("should walk through await", () => {
		expect.assertions(1);

		const inner = callExpression(memberExpression(identifier("service"), identifier("load")));
		const outer = callExpression(memberExpression(awaitExpression(inner), identifier("then")));

		expect(callsInChain(awaitExpression(outer))).toStrictEqual([outer, inner]);
	});

	it("should return nothing for an expression that is not a call", () => {
		expect.assertions(1);

		expect(callsInChain(identifier("service"))).toStrictEqual([]);
	});
});

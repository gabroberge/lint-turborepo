import {
	callExpression,
	chainExpression,
	identifier,
	memberExpression,
	taggedTemplateExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { testCalleeChain } from "./test-callee-chain";

describe(testCalleeChain, () => {
	it("should return a bare callee without modifiers", () => {
		expect.assertions(1);

		const test = identifier("it");

		expect(testCalleeChain(test)).toStrictEqual({ base: test, modifiers: [] });
	});

	it("should list the modifiers from the outermost", () => {
		expect.assertions(1);

		const test = identifier("it");
		const callee = memberExpression(memberExpression(test, identifier("skip")), identifier("each"));

		expect(testCalleeChain(callee)).toStrictEqual({ base: test, modifiers: ["each", "skip"] });
	});

	it("should walk through calls and tagged templates", () => {
		expect.assertions(1);

		const test = identifier("it");
		const factory = callExpression(memberExpression(test, identifier("each")));
		const tagged = taggedTemplateExpression(memberExpression(test, identifier("for")));

		expect([testCalleeChain(factory), testCalleeChain(tagged)]).toStrictEqual([
			{ base: test, modifiers: ["each"] },
			{ base: test, modifiers: ["for"] }
		]);
	});

	it("should walk through optional chaining", () => {
		expect.assertions(1);

		const test = identifier("it");
		const callee = chainExpression(memberExpression(test, identifier("skip"), { optional: true }));

		expect(testCalleeChain(callee)).toStrictEqual({ base: test, modifiers: ["skip"] });
	});

	it("should stop at a member that is not a modifier", () => {
		expect.assertions(1);

		const object = memberExpression(identifier("suite"), identifier("it"));
		const callee = memberExpression(object, identifier("todo"));

		expect(testCalleeChain(callee)).toStrictEqual({ base: object, modifiers: ["todo"] });
	});

	it("should stop at a computed modifier", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("it"), identifier("skip"), { computed: true });

		expect(testCalleeChain(callee)).toStrictEqual({ base: callee, modifiers: [] });
	});
});

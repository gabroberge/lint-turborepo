import { callExpression, identifier, memberExpression, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { eachCalleeName } from "./each-callee-name";

const each = identifier("each");

describe(eachCalleeName, () => {
	it("returns it for it.each", () => {
		expect.assertions(1);

		expect(eachCalleeName(memberExpression(identifier("it"), each))).toBe("it");
	});

	it("returns test for test.each", () => {
		expect.assertions(1);

		expect(eachCalleeName(memberExpression(identifier("test"), each))).toBe("test");
	});

	it("returns describe for describe.each", () => {
		expect.assertions(1);

		expect(eachCalleeName(memberExpression(identifier("describe"), each))).toBe("describe");
	});

	it("returns it for it.skip.each", () => {
		expect.assertions(1);

		const skip = memberExpression(identifier("it"), identifier("skip"));

		expect(eachCalleeName(memberExpression(skip, each))).toBe("it");
	});

	it("returns it for it.skipIf(condition).each", () => {
		expect.assertions(1);

		const skipIf = callExpression(memberExpression(identifier("it"), identifier("skipIf")), [
			identifier("condition")
		]);

		expect(eachCalleeName(memberExpression(skipIf, each))).toBe("it");
	});

	it("returns null for it.for", () => {
		expect.assertions(1);

		expect(eachCalleeName(memberExpression(identifier("it"), identifier("for")))).toBeNull();
	});

	it("returns null for a computed each access", () => {
		expect.assertions(1);

		const computed = memberExpression(identifier("it"), stringLiteral("each"), { computed: true });

		expect(eachCalleeName(computed)).toBeNull();
	});

	it("returns null for an unknown callee", () => {
		expect.assertions(1);

		expect(eachCalleeName(memberExpression(identifier("foo"), each))).toBeNull();
	});
});

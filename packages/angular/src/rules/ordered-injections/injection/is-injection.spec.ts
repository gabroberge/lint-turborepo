import { callExpression, identifier, memberExpression, propertyDefinition } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isInjection } from "./is-injection";

const injectCall = callExpression(identifier("inject"), [identifier("Router")]);

describe(isInjection, () => {
	it("recognizes a field initialized by inject()", () => {
		expect.assertions(1);

		expect(isInjection(propertyDefinition(identifier("router"), { value: injectCall }), ["inject"])).toBe(true);
	});

	it("recognizes any configured function", () => {
		expect.assertions(1);

		const value = callExpression(identifier("injectQuery"));

		expect(isInjection(propertyDefinition(identifier("users"), { value }), ["inject", "injectQuery"])).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("router"))],
		[
			"an access on the result",
			propertyDefinition(identifier("state"), { value: memberExpression(injectCall, identifier("state")) })
		],
		[
			"a member call",
			propertyDefinition(identifier("router"), {
				value: callExpression(memberExpression(identifier("di"), identifier("inject")))
			})
		],
		[
			"an unlisted function",
			propertyDefinition(identifier("value"), { value: callExpression(identifier("input")) })
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isInjection(field, ["inject"])).toBe(false);
	});
});

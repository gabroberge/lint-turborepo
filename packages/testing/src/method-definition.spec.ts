import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { methodDefinition } from "./method-definition";

describe(methodDefinition, () => {
	it("builds a plain instance method by default", () => {
		expect.assertions(1);

		const key = identifier("run");

		expect(methodDefinition(key)).toStrictEqual({
			computed: false,
			decorators: [],
			key,
			kind: "method",
			override: false,
			static: false,
			type: "MethodDefinition"
		});
	});

	it("applies the overrides", () => {
		expect.assertions(2);

		const method = methodDefinition(identifier("species"), { kind: "get", static: true });

		expect(method.kind).toBe("get");
		expect(method.static).toBe(true);
	});
});

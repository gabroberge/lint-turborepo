import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { arrow } from "../testing/arrow";
import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { member } from "../testing/member";
import { testCallCallback } from "./test-call-callback";

const title = { type: "Literal", value: "runs" } as ESTree.Argument;

describe(testCallCallback, () => {
	it.each(["it", "test"])("should return the body of %s", (name) => {
		expect.assertions(1);

		const body = arrow();

		expect(testCallCallback(call(identifier(name), [title, body]))).toBe(body);
	});

	it("should return the body of a modified test", () => {
		expect.assertions(1);

		const body = arrow();

		expect(testCallCallback(call(member(identifier("it"), "only"), [title, body]))).toBe(body);
	});

	it("should return the body of a parameterized test", () => {
		expect.assertions(1);

		const body = arrow();
		const factory = call(member(identifier("it"), "each"), [arrow()]);

		expect(testCallCallback(call(factory, [title, body]))).toBe(body);
	});

	it("should reject the factory call of a parameterized test", () => {
		expect.assertions(1);

		expect(testCallCallback(call(member(identifier("it"), "each"), [arrow()]))).toBeNull();
	});

	it("should reject a describe", () => {
		expect.assertions(1);

		expect(testCallCallback(call(identifier("describe"), [title, arrow()]))).toBeNull();
	});
});

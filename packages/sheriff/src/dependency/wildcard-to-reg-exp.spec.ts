import { describe, expect, it } from "vitest";

import { wildcardToRegExp } from "./wildcard-to-reg-exp";

describe(wildcardToRegExp, () => {
	it("lets * stand for any text", () => {
		expect.assertions(1);

		expect(wildcardToRegExp("domain:*").test("domain:billing:data")).toBe(true);
	});

	it("matches the whole text, special characters literally", () => {
		expect.assertions(2);

		expect(wildcardToRegExp("type.(ui)").test("type.(ui)")).toBe(true);
		expect(wildcardToRegExp("type.(ui)").test("typeX(ui)s")).toBe(false);
	});
});

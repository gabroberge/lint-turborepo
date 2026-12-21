import { Binary } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parseBinding } from "./parse-binding";

describe(parseBinding, () => {
	it("parses the expression", () => {
		expect.assertions(1);

		expect(parseBinding("a() && b", "host.ts").ast).toBeInstanceOf(Binary);
	});

	it("keeps the expression's source", () => {
		expect.assertions(1);

		expect(parseBinding("a() && b", "host.ts").source).toBe("a() && b");
	});

	it("reports an expression that does not parse", () => {
		expect.assertions(1);

		expect(parseBinding("a(", "host.ts").errors).not.toHaveLength(0);
	});
});

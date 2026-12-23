import { describe, expect, it } from "vitest";

import { plainCall } from "../testing/plain-call";
import { plainClosure } from "../testing/plain-closure";
import { plainTrace } from "../testing/plain-trace";
import { mentionsMethod } from "./mentions-method";

describe(mentionsMethod, () => {
	describe("when the traced code calls the method", () => {
		it("is true for a call of the code itself", () => {
			expect.assertions(1);

			expect(mentionsMethod(plainTrace({ calls: [plainCall("close")] }), "close")).toBe(true);
		});

		it("is true for a call in a function nested at any depth", () => {
			expect.assertions(1);

			const trace = plainTrace({
				closures: [plainClosure({ closures: [plainClosure({ calls: [plainCall("close")] })] })]
			});

			expect(mentionsMethod(trace, "close")).toBe(true);
		});
	});

	describe("when the traced code does not call the method", () => {
		it("is false for other methods", () => {
			expect.assertions(1);

			const trace = plainTrace({
				calls: [plainCall("listen")],
				closures: [plainClosure({ calls: [plainCall("init")] })]
			});

			expect(mentionsMethod(trace, "close")).toBe(false);
		});

		it("does not read the functions the value is handed to", () => {
			expect.assertions(1);

			const trace = plainTrace({
				handoffs: [
					{
						key: "setup",
						name: "setup",
						reach: { kind: "always" },
						read: () => plainTrace({ calls: [plainCall("close")] })
					}
				]
			});

			expect(mentionsMethod(trace, "close")).toBe(false);
		});
	});
});

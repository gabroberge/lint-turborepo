import { describe, expect, it } from "vitest";

import { singleValue } from "../testing/single-value";
import { repetitionMessage } from "./repetition-message";

describe(repetitionMessage, () => {
	describe("when the decorator is one of the default list", () => {
		it("says the first one counts", () => {
			expect.assertions(1);

			const repetition = { first: singleValue("HttpCode"), repeated: singleValue("HttpCode") };

			expect(repetitionMessage(repetition)).toBe("repeated");
		});

		it("points to a path array for one HTTP method decorator written twice", () => {
			expect.assertions(1);

			const repetition = {
				first: singleValue("Get", "http-method"),
				repeated: singleValue("Get", "http-method")
			};

			expect(repetitionMessage(repetition)).toBe("repeatedRoute");
		});

		it("names both decorators for two different HTTP method decorators", () => {
			expect.assertions(1);

			const repetition = {
				first: singleValue("Get", "http-method"),
				repeated: singleValue("Post", "http-method")
			};

			expect(repetitionMessage(repetition)).toBe("conflictingHttpMethods");
		});
	});

	describe("when the decorator is a configured name", () => {
		it("does not say which one counts", () => {
			expect.assertions(1);

			const repetition = {
				first: singleValue("Roles", "Roles", "configured"),
				repeated: singleValue("Roles", "Roles", "configured")
			};

			expect(repetitionMessage(repetition)).toBe("repeatedConfigured");
		});
	});
});

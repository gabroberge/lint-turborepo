import { describe, expect, it } from "vitest";

import { errorMessage } from "./error-message";
import { UserError } from "./user-error";

describe(errorMessage, () => {
	it("shows a user error with its code", () => {
		expect.assertions(1);

		expect(errorMessage("Encapsulation", new UserError("SH-002", "No rule"))).toBe("User Error: SH-002 - No rule");
	});

	it("shows any other error as an internal error of the rule", () => {
		expect.assertions(1);

		expect(errorMessage("Encapsulation", new Error("broken"))).toBe("Encapsulation (internal error): broken");
	});

	it("shows a thrown value that is not an error as text", () => {
		expect.assertions(1);

		expect(errorMessage("Deep Import", "broken")).toBe("Deep Import (internal error): broken");
	});
});

import { describe, expect, it } from "vitest";

import { fixtureClass } from "./fixture-class";

describe(fixtureClass, { timeout: 60_000 }, () => {
	it("gives the declaration of the class", () => {
		expect.assertions(1);

		expect(fixtureClass("shared.ts", "Second").name?.text).toBe("Second");
	});

	it("throws for a file the fixture program does not hold", () => {
		expect.assertions(1);

		expect(() => fixtureClass("missing.ts", "Card")).toThrow("missing.ts is not in the fixture program");
	});

	it("throws for a class the file does not declare", () => {
		expect.assertions(1);

		expect(() => fixtureClass("card.ts", "Missing")).toThrow("card.ts does not declare Missing");
	});
});

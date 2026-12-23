import { describe, expect, it } from "vitest";

import { registrationMessage } from "./registration-message";

describe(registrationMessage, () => {
	describe("a class that one module exports", () => {
		it("names that module alone, among the modules that provide the class", () => {
			expect.assertions(1);

			const duplicate = { others: ["BillingModule", "UsersModule"], owner: "UsersModule" };

			expect(registrationMessage("UsersService", duplicate)).toStrictEqual({
				data: { name: "UsersService", owner: "UsersModule" },
				messageId: "ownedElsewhere"
			});
		});
	});

	describe("a class without an owner", () => {
		it.each([
			["one other module", ["UsersModule"], "`UsersModule`"],
			["two other modules", ["BillingModule", "UsersModule"], "`BillingModule` and `UsersModule`"],
			[
				"three other modules",
				["BillingModule", "MailModule", "UsersModule"],
				"`BillingModule`, `MailModule` and `UsersModule`"
			]
		])("names %s", (_, others, modules) => {
			expect.assertions(1);

			expect(registrationMessage("Clock", { others, owner: null })).toStrictEqual({
				data: { modules, name: "Clock" },
				messageId: "providedElsewhere"
			});
		});
	});
});

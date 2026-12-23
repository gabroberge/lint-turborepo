import { describe, expect, it } from "vitest";

import { propagationMessage } from "./propagation-message";

describe(propagationMessage, () => {
	describe("a host that injects a request-scoped class", () => {
		it.each([
			["strategy", "strategyInjectsScoped"],
			["schedule", "scheduleInjectsScoped"]
		] as const)("names the class as the dependency to resolve, for a %s", (kind, messageId) => {
			expect.assertions(1);

			expect(propagationMessage(kind, "JwtStrategy", { classes: ["TenantContext"], end: "class" })).toStrictEqual(
				{
					data: { chain: "`TenantContext`", dependency: "TenantContext", host: "JwtStrategy" },
					messageId
				}
			);
		});
	});

	describe("a host that injects a class made request-scoped by what it injects", () => {
		it("names every class of the chain, and the first one as the dependency to resolve", () => {
			expect.assertions(1);

			const classes = ["UsersService", "TenantRepository", "TenantContext"];

			expect(propagationMessage("strategy", "JwtStrategy", { classes, end: "class" })).toStrictEqual({
				data: {
					chain: "`UsersService`, which injects `TenantRepository`, which injects `TenantContext`",
					dependency: "UsersService",
					host: "JwtStrategy"
				},
				messageId: "strategyInjectsScoped"
			});
		});

		it("ends the chain with the REQUEST object a class injects", () => {
			expect.assertions(1);

			expect(
				propagationMessage("schedule", "ReportsJob", { classes: ["AuditTrail"], end: "request-token" })
			).toStrictEqual({
				data: {
					chain: "`AuditTrail`, which injects the `REQUEST` object",
					dependency: "AuditTrail",
					host: "ReportsJob"
				},
				messageId: "scheduleInjectsScoped"
			});
		});
	});

	describe("a host that injects the REQUEST token itself", () => {
		it.each([
			["strategy", "strategyInjectsRequest"],
			["schedule", "scheduleInjectsRequest"]
		] as const)("names the host alone, for a %s", (kind, messageId) => {
			expect.assertions(1);

			expect(propagationMessage(kind, "JwtStrategy", { classes: [], end: "request-token" })).toStrictEqual({
				data: { host: "JwtStrategy" },
				messageId
			});
		});
	});
});

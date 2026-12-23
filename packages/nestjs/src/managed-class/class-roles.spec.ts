import { describe, expect, it } from "vitest";

import type { DecoratorName } from "./class-roles";
import { classRoles } from "./class-roles";

function common(name: string): DecoratorName {
	return { name, package: "@nestjs/common" };
}

describe(classRoles, () => {
	describe("a class under one decorator that gives a role", () => {
		it.each([
			["module", common("Module")],
			["controller", common("Controller")],
			["provider", common("Injectable")],
			["provider", common("Catch")],
			["provider", { name: "Resolver", package: "@nestjs/graphql" }],
			["provider", { name: "WebSocketGateway", package: "@nestjs/websockets" }],
			["provider", { name: "CommandHandler", package: "@nestjs/cqrs" }],
			["provider", { name: "Processor", package: "@nestjs/bullmq" }]
		])("is a %s under %o", (role, decorator) => {
			expect.assertions(1);

			expect(classRoles([decorator])).toStrictEqual([role]);
		});

		it("has the role among decorators that give none", () => {
			expect.assertions(1);

			expect(classRoles([common("Global"), common("Module"), common("UseGuards")])).toStrictEqual(["module"]);
		});
	});

	describe("a class under several decorators that give a role", () => {
		it("has each role once, in alphabetical order", () => {
			expect.assertions(1);

			const decorators = [common("Injectable"), common("Module"), common("Catch"), common("Controller")];

			expect(classRoles(decorators)).toStrictEqual(["controller", "module", "provider"]);
		});
	});

	describe("a class without a decorator that gives a role", () => {
		it.each([
			["no decorator", []],
			["a decorator that gives none", [common("Global")]],
			["the name of one from another NestJS package", [{ name: "Module", package: "@nestjs/core" }]]
		])("has no role under %s", (_, decorators) => {
			expect.assertions(1);

			expect(classRoles(decorators)).toStrictEqual([]);
		});
	});
});

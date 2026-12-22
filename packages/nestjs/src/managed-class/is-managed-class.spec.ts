import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isManagedClass } from "./is-managed-class";

/** Whether each class of `code` is managed, in source order. */
function managed(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "users.service.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(isManagedClass(node, context.sourceCode));
		}
	}));
}

describe(isManagedClass, () => {
	describe("when a decorator hands the class to the container", () => {
		it.each([
			["Controller", "@nestjs/common"],
			["Injectable", "@nestjs/common"],
			["Catch", "@nestjs/common"],
			["WebSocketGateway", "@nestjs/websockets"],
			["Resolver", "@nestjs/graphql"],
			["CommandHandler", "@nestjs/cqrs"],
			["QueryHandler", "@nestjs/cqrs"],
			["EventsHandler", "@nestjs/cqrs"],
			["Processor", "@nestjs/bullmq"],
			["Processor", "@nestjs/bull"]
		])("returns true for %s of %s", (name, source) => {
			expect.assertions(1);

			expect(managed(`import { ${name} } from "${source}";`, `@${name}()`, "class Users {}")).toStrictEqual([
				true
			]);
		});

		it("returns true among other decorators", () => {
			expect.assertions(1);

			const classes = managed(
				'import { Injectable, UseGuards } from "@nestjs/common";',
				"@UseGuards(AuthGuard)",
				"@Injectable()",
				"class Users {}"
			);

			expect(classes).toStrictEqual([true]);
		});
	});

	describe("when no decorator hands the class to the container", () => {
		it.each([
			["no decorator", "", ""],
			["a Module", 'import { Module } from "@nestjs/common";', "@Module({})"],
			[
				"the same name from another NestJS package",
				'import { Processor } from "@nestjs/common";',
				"@Processor()"
			],
			["the same name from another package", 'import { Injectable } from "@angular/core";', "@Injectable()"],
			["a local function of the same name", "const Injectable = () => () => undefined;", "@Injectable()"]
		])("returns false for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(managed(declaration, decorator, "class Users {}")).toStrictEqual([false]);
		});
	});
});

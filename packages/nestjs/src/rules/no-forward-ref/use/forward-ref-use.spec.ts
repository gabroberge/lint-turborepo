import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isForwardRefCall } from "../../../forward-ref";
import type { ForwardRefUse } from "./forward-ref-use";
import { forwardRefUse } from "./forward-ref-use";

const IMPORT = 'import { forwardRef, Inject, Injectable, Module } from "@nestjs/common";';

/** The lines of an injectable class whose body is `members`. */
function classFile(...members: string[]): string[] {
	return ["@Injectable()", "class UsersService {", ...members, "}"];
}

/** The lines of a module whose metadata is `metadata`. */
function moduleFile(metadata: string): string[] {
	return [`@Module(${metadata})`, "class UsersModule {}"];
}

/** The use of each `forwardRef()` call of `code`, in source order. */
function uses(...code: string[]): ForwardRefUse[] {
	return visitCode<ForwardRefUse>(lines(IMPORT, ...code), "users.module.ts", (context, collect) => ({
		CallExpression(node) {
			if (isForwardRefCall(context.sourceCode, node)) {
				collect(forwardRefUse(context.sourceCode, node));
			}
		}
	}));
}

describe(forwardRefUse, () => {
	describe("when the call is listed under imports", () => {
		it.each([
			["module metadata", moduleFile("{ imports: [ConfigModule, forwardRef(() => OrdersModule)] }")],
			["a call under a wrapper", moduleFile("{ imports: [forwardRef(() => OrdersModule) as never] }")],
			[
				"the object a dynamic module returns",
				["const dynamic = { module: UsersModule, imports: [forwardRef(() => OrdersModule)] };"]
			]
		])("returns import for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(...code)).toStrictEqual(["import"]);
		});
	});

	describe("when the call names an injected token", () => {
		it.each([
			[
				"the @Inject() of a constructor parameter",
				classFile("\tconstructor(@Inject(forwardRef(() => OrdersService)) orders: OrdersService) {}")
			],
			[
				"the @Inject() of a property",
				classFile("\t@Inject(forwardRef(() => OrdersService))", "\torders!: OrdersService;")
			],
			[
				"an element of a factory's inject",
				moduleFile(
					"{ providers: [{ provide: USERS, useFactory: build, inject: [forwardRef(() => OrdersService)] }] }"
				)
			]
		])("returns injection for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(...code)).toStrictEqual(["injection"]);
		});

		it("follows an alias of Inject", () => {
			expect.assertions(1);

			const code = [
				'import { Inject as Token } from "@nestjs/common";',
				...classFile("\tconstructor(@Token(forwardRef(() => OrdersService)) orders: OrdersService) {}")
			];

			expect(uses(...code)).toStrictEqual(["injection"]);
		});
	});

	describe("when the place of the call shows neither", () => {
		it.each([
			["an entry of exports", moduleFile("{ exports: [forwardRef(() => OrdersModule)] }")],
			["a variable", ["const orders = forwardRef(() => OrdersModule);"]],
			["a spread under imports", moduleFile("{ imports: [...forwardRef(() => OrdersModule)] }")],
			[
				"the argument of another decorator",
				classFile("\tconstructor(@Lazy(forwardRef(() => OrdersService)) orders: OrdersService) {}")
			],
			[
				"the argument of a local Inject",
				[
					"function wrap(Inject: (token: unknown) => ParameterDecorator) {",
					"\tclass UsersFacade {",
					"\t\tconstructor(@Inject(forwardRef(() => OrdersService)) orders: OrdersService) {}",
					"\t}",
					"}"
				]
			]
		])("returns other for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(...code)).toStrictEqual(["other"]);
		});
	});
});

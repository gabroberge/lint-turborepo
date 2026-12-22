import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { singleValueDecorators } from "./single-value-decorators";

interface DecoratorSummary {
	group: string;
	origin: string;
	text: string;
}

/** The single-value decorators among `decorators`, written on a class after `declaration`. */
function singleValues(declaration: string, decorators: string[], additional: string[] = []): DecoratorSummary[] {
	const code = lines(declaration, ...decorators, "class UsersController {}");

	return visitCode<DecoratorSummary>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const { group, origin, text } of singleValueDecorators(
				context.sourceCode,
				node.decorators,
				additional
			)) {
				collect({ group, origin, text });
			}
		}
	}));
}

describe(singleValueDecorators, () => {
	describe("when a decorator is a single-value export of @nestjs/common", () => {
		it.each([
			"Catch",
			"Controller",
			"Global",
			"HttpCode",
			"Injectable",
			"Module",
			"Redirect",
			"Render",
			"Sse",
			"Version"
		])("returns %s in a group of its own", (name) => {
			expect.assertions(1);

			expect(singleValues(`import { ${name} } from "@nestjs/common";`, [`@${name}()`])).toStrictEqual([
				{ group: name, origin: "default", text: name }
			]);
		});

		it.each(["All", "Delete", "Get", "Head", "Options", "Patch", "Post", "Put", "QueryMethod", "Search"])(
			"returns %s in the group of the HTTP methods",
			(name) => {
				expect.assertions(1);

				expect(singleValues(`import { ${name} } from "@nestjs/common";`, [`@${name}()`])).toStrictEqual([
					{ group: "http-method", origin: "default", text: name }
				]);
			}
		);

		it("groups an alias under the exported name and keeps the alias as text", () => {
			expect.assertions(1);

			expect(
				singleValues('import { HttpCode as Status } from "@nestjs/common";', ["@Status(204)"])
			).toStrictEqual([{ group: "HttpCode", origin: "default", text: "Status" }]);
		});

		it("reads a member of a namespace import", () => {
			expect.assertions(1);

			expect(singleValues('import * as nest from "@nestjs/common";', ['@nest.Get("active")'])).toStrictEqual([
				{ group: "http-method", origin: "default", text: "nest.Get" }
			]);
		});

		it("reads a decorator written without its call", () => {
			expect.assertions(1);

			expect(singleValues('import { Global } from "@nestjs/common";', ["@Global"])).toStrictEqual([
				{ group: "Global", origin: "default", text: "Global" }
			]);
		});

		it("returns them in source order, without the other decorators", () => {
			expect.assertions(1);

			const found = singleValues('import { Controller, Injectable, UseGuards } from "@nestjs/common";', [
				"@Injectable()",
				"@UseGuards(AuthGuard)",
				'@Controller("users")'
			]);

			expect(found.map((decorator) => decorator.group)).toStrictEqual(["Injectable", "Controller"]);
		});
	});

	describe("when a decorator is not in the default list", () => {
		it.each([
			["UseGuards", "@UseGuards(AuthGuard)"],
			["UseInterceptors", "@UseInterceptors(LoggingInterceptor)"],
			["UsePipes", "@UsePipes(ValidationPipe)"],
			["UseFilters", "@UseFilters(HttpFilter)"],
			["Header", '@Header("Vary", "Accept")'],
			["SetMetadata", '@SetMetadata("roles", [])']
		])("returns nothing for %s, which accumulates", (name, decorator) => {
			expect.assertions(1);

			expect(singleValues(`import { ${name} } from "@nestjs/common";`, [decorator])).toStrictEqual([]);
		});

		it.each([
			["the same name from another NestJS package", 'import { Controller } from "@nestjs/microservices";'],
			["the same name from another package", 'import { Controller } from "./decorators";'],
			["a local function of the same name", "const Controller = () => () => undefined;"],
			["a type-only import", 'import type { Controller } from "@nestjs/common";']
		])("returns nothing for %s", (_, declaration) => {
			expect.assertions(1);

			expect(singleValues(declaration, ["@Controller()"])).toStrictEqual([]);
		});
	});

	describe("when a decorator is written with an additional name", () => {
		it("returns it as configured, in a group of its name", () => {
			expect.assertions(1);

			expect(singleValues('import { Roles } from "./roles";', ['@Roles("admin")'], ["Roles"])).toStrictEqual([
				{ group: "Roles", origin: "configured", text: "Roles" }
			]);
		});

		it("matches the property of a member access", () => {
			expect.assertions(1);

			expect(
				singleValues('import * as decorators from "./decorators";', ["@decorators.Roles()"], ["Roles"])
			).toStrictEqual([{ group: "Roles", origin: "configured", text: "decorators.Roles" }]);
		});

		it("returns an accumulating export of @nestjs/common that is listed", () => {
			expect.assertions(1);

			expect(
				singleValues(
					'import { SetMetadata } from "@nestjs/common";',
					['@SetMetadata("roles", [])'],
					["SetMetadata"]
				)
			).toStrictEqual([{ group: "SetMetadata", origin: "configured", text: "SetMetadata" }]);
		});

		it("keeps a default decorator in its default group", () => {
			expect.assertions(1);

			expect(singleValues('import { Get } from "@nestjs/common";', ["@Get()"], ["Get"])).toStrictEqual([
				{ group: "http-method", origin: "default", text: "Get" }
			]);
		});

		it.each([
			["another name", "@Permissions()"],
			["a call that returns the decorator", "@(Roles.of())()"]
		])("returns nothing for %s", (_, decorator) => {
			expect.assertions(1);

			expect(singleValues('import { Permissions, Roles } from "./roles";', [decorator], ["Roles"])).toStrictEqual(
				[]
			);
		});
	});
});

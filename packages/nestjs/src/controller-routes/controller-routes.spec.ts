import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { Context, ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { controllerRoutes } from "./controller-routes";
import type { HandlerSummary } from "./testing/handler-summary";
import { handlerSummary } from "./testing/handler-summary";
import type { OptionsSummary } from "./testing/options-summary";
import { optionsSummary } from "./testing/options-summary";

interface ControllerSummary extends OptionsSummary {
	handlers: HandlerSummary[];
}

const IMPORTS = 'import { All, Controller, Get, Post, Version, VERSION_NEUTRAL } from "@nestjs/common";';

/** The routes of a controller declared with `decorator` around `members`. */
function controller(decorator: string, ...members: string[]): ControllerSummary | null | undefined {
	const [found] = routes(
		IMPORTS,
		decorator,
		"class UsersController {",
		...members.map((member) => `\t${member}`),
		"}"
	);

	return found;
}

/** The routes of each class of `code`, in the order the classes end. */
function routes(...code: string[]): (ControllerSummary | null)[] {
	return visitCode<ControllerSummary | null>(lines(...code), "users.controller.ts", (context, collect) => ({
		"ClassDeclaration:exit"(node) {
			collect(summary(context, node));
		},
		"ClassExpression:exit"(node) {
			collect(summary(context, node));
		}
	}));
}

function summary(context: Context, node: ESTree.Class): ControllerSummary | null {
	const declared = controllerRoutes(context.sourceCode, node);
	if (declared === null) {
		return null;
	}

	return {
		...optionsSummary(context.sourceCode, declared),
		handlers: declared.handlers.map((handler) => handlerSummary(context.sourceCode, handler))
	};
}

describe(controllerRoutes, () => {
	describe("the prefixes of a controller", () => {
		it.each([
			["no argument", "@Controller()", [""]],
			["a path", '@Controller("users")', ["users"]],
			["an array of paths", '@Controller(["users", "members"])', ["users", "members"]],
			["an options object", '@Controller({ path: "users", host: "example.com" })', ["users"]],
			[
				"an options object with a path array",
				'@Controller({ path: ["users", "members"] })',
				["users", "members"]
			],
			["an options object without a path", '@Controller({ host: "example.com" })', [""]]
		])("reads %s", (_, decorator, prefixes) => {
			expect.assertions(1);

			expect(controller(decorator)).toStrictEqual({ handlers: [], prefixes, version: null });
		});

		it("resolves a prefix built from constants of the file", () => {
			expect.assertions(1);

			const found = routes(
				IMPORTS,
				'const API = "api";',
				"const USERS = `${API}/users`;",
				"@Controller(USERS)",
				"class UsersController {}"
			);

			expect(found).toStrictEqual([{ handlers: [], prefixes: ["api/users"], version: null }]);
		});

		it("marks a prefix that cannot be read and resolves the others", () => {
			expect.assertions(1);

			expect(controller('@Controller(["users", membersPath()])')).toStrictEqual({
				handlers: [],
				prefixes: ["users", { unresolved: "membersPath()" }],
				version: null
			});
		});
	});

	describe("the version of a controller", () => {
		it("reads a literal version option and gives it to its handlers", () => {
			expect.assertions(1);

			expect(controller('@Controller({ path: "users", version: "1" })', "@Get() list() {}")).toStrictEqual({
				handlers: [
					{
						name: "list",
						routes: [{ method: "GET", paths: [""] }],
						version: { kind: "resolved", values: ["1"] }
					}
				],
				prefixes: ["users"],
				version: { kind: "resolved", values: ["1"] }
			});
		});

		it("marks a version option that is not a literal unresolved", () => {
			expect.assertions(1);

			expect(controller('@Controller({ path: "users", version: VERSION_NEUTRAL })')).toStrictEqual({
				handlers: [],
				prefixes: ["users"],
				version: { kind: "unresolved" }
			});
		});

		it("lets a handler replace it with its own @Version", () => {
			expect.assertions(1);

			const found = controller(
				'@Controller({ version: "1" })',
				"@Get() list() {}",
				'@Version("2") @Get(":id") find() {}'
			);

			expect(found?.handlers.map((handler) => handler.version)).toStrictEqual([
				{ kind: "resolved", values: ["1"] },
				{ kind: "resolved", values: ["2"] }
			]);
		});
	});

	describe("the handlers of a controller", () => {
		it("reads the method and paths of each handler, in source order", () => {
			expect.assertions(1);

			const found = controller(
				'@Controller("users")',
				"@Get() list() {}",
				'@Get(["active", "enabled"]) active() {}',
				'@All("*rest") fallback() {}',
				'@Get("me") @Post("me") me() {}'
			);

			expect(found?.handlers).toStrictEqual([
				{ name: "list", routes: [{ method: "GET", paths: [""] }], version: null },
				{ name: "active", routes: [{ method: "GET", paths: ["active", "enabled"] }], version: null },
				{ name: "fallback", routes: [{ method: "ALL", paths: ["*rest"] }], version: null },
				{
					name: "me",
					routes: [
						{ method: "GET", paths: ["me"] },
						{ method: "POST", paths: ["me"] }
					],
					version: null
				}
			]);
		});

		it("leaves out members that declare no handler", () => {
			expect.assertions(1);

			const found = controller(
				'@Controller("users")',
				"constructor() {}",
				"helper() {}",
				"@Get() static create() {}",
				"@Get() list() {}"
			);

			expect(found?.handlers.map((handler) => handler.name)).toStrictEqual(["list"]);
		});

		it("leaves the handlers of a nested controller to that controller", () => {
			expect.assertions(1);

			const found = routes(
				IMPORTS,
				'@Controller("users")',
				"class UsersController {",
				"\t@Get() list() {",
				'\t\t@Controller("inner")',
				"\t\tclass InnerController {",
				'\t\t\t@Post("nested") create() {}',
				"\t\t}",
				"\t}",
				"}"
			);

			expect(found.map((declared) => declared?.handlers.map((handler) => handler.name))).toStrictEqual([
				["create"],
				["list"]
			]);
		});
	});

	describe("when some paths cannot be read", () => {
		it("marks them unresolved and resolves every other path of the class", () => {
			expect.assertions(1);

			const found = routes(
				IMPORTS,
				'import { REPORTS } from "./paths";',
				'enum Path { Stats = "stats" }',
				'const ACTIVE = "active";',
				'@Controller("users")',
				"class UsersController {",
				"\t@Get(REPORTS) reports() {}",
				"\t@Get(Path.Stats) stats() {}",
				'\t@Get(pathOf("audit")) audit() {}',
				"\t@Get([ACTIVE, REPORTS, `${ACTIVE}/:id`]) active() {}",
				'\t@Get(":id") find() {}',
				"}"
			);

			expect(found[0]?.handlers.map((handler) => handler.routes[0]?.paths)).toStrictEqual([
				[{ unresolved: "REPORTS" }],
				[{ unresolved: "Path.Stats" }],
				[{ unresolved: 'pathOf("audit")' }],
				["active", { unresolved: "REPORTS" }, "active/:id"],
				[":id"]
			]);
		});
	});

	describe("when the class is not a NestJS controller", () => {
		it.each([
			["an undecorated class", "", ""],
			["a class with another NestJS decorator", 'import { Injectable } from "@nestjs/common";', "@Injectable()"],
			["a class with a local Controller decorator", "const Controller = () => () => undefined;", "@Controller()"]
		])("returns null for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(routes(declaration, decorator, "class UsersService {}")).toStrictEqual([null]);
		});
	});

	describe("when the controller is a class expression", () => {
		it("reads its routes", () => {
			expect.assertions(1);

			const found = routes(
				IMPORTS,
				'const UsersController = @Controller("users") class {',
				"\t@Get() list() {}",
				"};"
			);

			expect(found).toStrictEqual([
				{
					handlers: [{ name: "list", routes: [{ method: "GET", paths: [""] }], version: null }],
					prefixes: ["users"],
					version: null
				}
			]);
		});
	});
});

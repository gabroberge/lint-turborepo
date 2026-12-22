import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { RouteSummary } from "../testing/route-summary";
import { routeSummary } from "../testing/route-summary";
import { handlerRoute } from "./handler-route";

function handler(importLine: string, decorator: string): string[] {
	return [importLine, "class UsersController {", `\t${decorator}`, "\thandle() {}", "}"];
}

/** The route of each decorator of `code`, in source order. */
function routes(...code: string[]): (RouteSummary | null)[] {
	return visitCode<RouteSummary | null>(lines(...code), "users.controller.ts", (context, collect) => ({
		Decorator(node) {
			const route = handlerRoute(context.sourceCode, node);
			if (route === null) {
				collect(null);

				return;
			}

			collect(routeSummary(context.sourceCode, route));
		}
	}));
}

describe(handlerRoute, () => {
	describe("when the decorator is an HTTP method decorator of @nestjs/common", () => {
		it.each([
			["All", "ALL"],
			["Delete", "DELETE"],
			["Get", "GET"],
			["Head", "HEAD"],
			["Options", "OPTIONS"],
			["Patch", "PATCH"],
			["Post", "POST"],
			["Put", "PUT"],
			["Search", "SEARCH"]
		])("returns the method of @%s with its path", (name, method) => {
			expect.assertions(1);

			const found = routes(...handler(`import { ${name} } from "@nestjs/common";`, `@${name}("active")`));

			expect(found).toStrictEqual([{ method, paths: ["active"] }]);
		});

		it("returns the root path of a decorator without an argument", () => {
			expect.assertions(1);

			const found = routes(...handler('import { Get } from "@nestjs/common";', "@Get()"));

			expect(found).toStrictEqual([{ method: "GET", paths: [""] }]);
		});

		it("returns each path of an array, resolved or not", () => {
			expect.assertions(1);

			const found = routes(...handler('import { Get } from "@nestjs/common";', '@Get(["active", activePath()])'));

			expect(found).toStrictEqual([{ method: "GET", paths: ["active", { unresolved: "activePath()" }] }]);
		});

		it("keeps the decorator node", () => {
			expect.assertions(1);

			const found = visitCode<boolean>(
				lines(...handler('import { Get } from "@nestjs/common";', "@Get()")),
				"users.controller.ts",
				(context, collect) => ({
					Decorator(node) {
						collect(handlerRoute(context.sourceCode, node)?.decorator === node);
					}
				})
			);

			expect(found).toStrictEqual([true]);
		});
	});

	describe("when the decorator is not an HTTP method decorator of @nestjs/common", () => {
		it.each([
			["another export of the package", 'import { UseGuards } from "@nestjs/common";', "@UseGuards(AuthGuard)"],
			["the same name from another package", 'import { Get } from "./decorators";', '@Get("active")'],
			["an HTTP method name of another NestJS package", 'import { Get } from "@nestjs/core";', '@Get("active")'],
			["an undeclared name", "", '@Get("active")']
		])("returns null for %s", (_, importLine, decorator) => {
			expect.assertions(1);

			expect(routes(...handler(importLine, decorator))).toStrictEqual([null]);
		});
	});
});

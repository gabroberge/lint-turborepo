import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { GlobalEnhancerToken } from "../../../module-metadata";
import { enhancerToken } from "./enhancer-token";

const guard: GlobalEnhancerToken = { enhancer: "guard", name: "APP_GUARD" };

/** The token of the first argument of each `lookup(…)` call of `code`, in source order. */
function tokens(...code: string[]): (GlobalEnhancerToken | null)[] {
	return visitCode<GlobalEnhancerToken | null>(lines(...code), "app.module.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "Identifier" && node.callee.name === "lookup") {
				collect(enhancerToken(context.sourceCode, node.arguments[0]));
			}
		}
	}));
}

describe(enhancerToken, () => {
	describe("when the argument is a global enhancer token of @nestjs/core", () => {
		it.each([
			["a named import", 'import { APP_GUARD } from "@nestjs/core";', "lookup(APP_GUARD);"],
			["an aliased import", 'import { APP_GUARD as GUARD } from "@nestjs/core";', "lookup(GUARD);"],
			["a member of a namespace import", 'import * as core from "@nestjs/core";', "lookup(core.APP_GUARD);"],
			["a token under a wrapper", 'import { APP_GUARD } from "@nestjs/core";', "lookup(APP_GUARD as symbol);"]
		])("returns the token of %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(tokens(declaration, call)).toStrictEqual([guard]);
		});

		it("names the enhancer of each token", () => {
			expect.assertions(1);

			const found = tokens(
				'import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";',
				"lookup(APP_FILTER);",
				"lookup(APP_INTERCEPTOR);",
				"lookup(APP_PIPE);"
			);

			expect(found).toStrictEqual([
				{ enhancer: "filter", name: "APP_FILTER" },
				{ enhancer: "interceptor", name: "APP_INTERCEPTOR" },
				{ enhancer: "pipe", name: "APP_PIPE" }
			]);
		});
	});

	describe("when the argument is anything else", () => {
		it.each([
			["a local constant of that name", 'const APP_GUARD = "APP_GUARD";', "lookup(APP_GUARD);"],
			["the same name from another module", 'import { APP_GUARD } from "./tokens";', "lookup(APP_GUARD);"],
			["another export of @nestjs/core", 'import { REQUEST } from "@nestjs/core";', "lookup(REQUEST);"],
			["a spread", 'import { APP_GUARD } from "@nestjs/core";', "lookup(...[APP_GUARD]);"],
			["no argument", 'import { APP_GUARD } from "@nestjs/core";', "lookup();"]
		])("returns null for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(tokens(declaration, call)).toStrictEqual([null]);
		});
	});
});

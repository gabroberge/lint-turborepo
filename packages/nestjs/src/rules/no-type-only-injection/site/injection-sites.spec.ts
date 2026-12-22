import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { SiteSummary } from "../testing/site-summary";
import { siteSummary } from "../testing/site-summary";
import { injectionSites } from "./injection-sites";

/** The sites of the class `UsersFacade` with the members `body`. */
function sites(...body: string[]): SiteSummary[] {
	const code = lines("class UsersFacade {", ...body, "}");

	return visitCode<SiteSummary>(code, "users.facade.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const site of injectionSites(node)) {
				collect(siteSummary(context.sourceCode, site));
			}
		}
	}));
}

describe(injectionSites, () => {
	describe("when the class has a constructor", () => {
		it("returns one site per parameter", () => {
			expect.assertions(1);

			const found = sites("\tconstructor(users: UsersService, @Inject(CLOCK) clock: Clock) {}");

			expect(found).toStrictEqual([
				{ decorators: [], target: "parameter", type: "UsersService" },
				{ decorators: ["@Inject(CLOCK)"], target: "parameter", type: "Clock" }
			]);
		});
	});

	describe("when the class has properties", () => {
		it("returns one site per property, with its decorators and its type", () => {
			expect.assertions(1);

			const found = sites("\t@Inject()", "\tusers!: UsersService;", "\tcount = 0;");

			expect(found).toStrictEqual([
				{ decorators: ["@Inject()"], target: "property", type: "UsersService" },
				{ decorators: [], target: "property", type: null }
			]);
		});
	});

	describe("when the class has other members", () => {
		it("returns nothing for the parameters of a method", () => {
			expect.assertions(1);

			expect(sites("\tfind(users: UsersService): void {}")).toStrictEqual([]);
		});

		it("returns nothing for the members of a nested class", () => {
			expect.assertions(1);

			const found = sites("\tbuild(): unknown {", "\t\treturn class { users!: UsersService; };", "\t}");

			expect(found).toStrictEqual([]);
		});
	});
});

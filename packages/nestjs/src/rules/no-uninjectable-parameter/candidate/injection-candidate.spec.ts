import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { injectionSites } from "../../../injection-site";
import { injectionCandidate } from "./injection-candidate";

interface CandidateSummary {
	annotation: string;
	node: string;
	source: string;
}

const IMPORTS = [
	'import { Inject, Optional } from "@nestjs/common";',
	'import type { OrdersService } from "./orders.service";',
	'import { UsersService } from "./users.service";'
];

/** The candidate of each site of the class `UsersFacade` with the members `body`, `null` for a site that is none. */
function candidates(...body: string[]): (CandidateSummary | null)[] {
	const code = lines(...IMPORTS, "class UsersFacade {", ...body, "}");

	return visitCode<CandidateSummary | null>(code, "users.facade.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const site of injectionSites(node)) {
				const candidate = injectionCandidate(context.sourceCode, site);
				if (candidate === null) {
					collect(null);
				} else {
					collect({
						annotation: candidate.annotation.kind,
						node: context.sourceCode.getText(candidate.node),
						source: candidate.source
					});
				}
			}
		}
	}));
}

function parameters(...written: string[]): (CandidateSummary | null)[] {
	return candidates(`\tconstructor(${written.join(", ")}) {}`);
}

describe(injectionCandidate, () => {
	describe("when Nest reads the token of a constructor parameter from its type", () => {
		it.each([
			["no decorator", "", "type"],
			["@Optional() alone", "@Optional() ", "type"],
			["a bare @Inject()", "@Inject() ", "inject-type"]
		])("is a candidate with %s", (_, decorators, source) => {
			expect.assertions(1);

			expect(parameters(`${decorators}users: UsersService`)).toStrictEqual([
				{ annotation: "reference", node: "users: UsersService", source }
			]);
		});

		it("carries the form of the annotation", () => {
			expect.assertions(1);

			const found = parameters("users", "retries: number", "private readonly orders: UsersService | null");

			expect(found.map((candidate) => candidate?.annotation)).toStrictEqual([
				"missing",
				"not-class",
				"reference"
			]);
		});
	});

	describe("when a property is decorated with a bare @Inject()", () => {
		it("is a candidate", () => {
			expect.assertions(1);

			expect(candidates("\t@Inject() users!: UsersService;")).toStrictEqual([
				{ annotation: "reference", node: "@Inject() users!: UsersService;", source: "inject-type" }
			]);
		});
	});

	describe("when the file shows there is nothing to check", () => {
		it.each([
			["a parameter whose token @Inject() names", "\tconstructor(@Inject(USERS) users: UsersPort) {}"],
			[
				"a parameter under a decorator the plugin does not know",
				"\tconstructor(@InjectUsers() users: number) {}"
			],
			["a rest parameter", "\tconstructor(...users: UsersService[]) {}"],
			["a parameter typed by a type-only import", "\tconstructor(orders: OrdersService) {}"],
			["a parameter typed by a type-only import or null", "\tconstructor(orders: OrdersService | null) {}"],
			["a property without a decorator", "\tusers!: UsersPort;"],
			["a property under @Optional() alone", "\t@Optional() users!: UsersPort;"],
			["a property whose token @Inject() names", "\t@Inject(USERS) users!: UsersPort;"]
		])("is no candidate for %s", (_, member) => {
			expect.assertions(1);

			expect(candidates(member)).toStrictEqual([null]);
		});
	});
});

import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { HostKind } from "./host-kind";
import { hostKind } from "./host-kind";

const PASSPORT = 'import { PassportStrategy } from "@nestjs/passport";';
const SCHEDULE = 'import { Cron, Interval, Timeout } from "@nestjs/schedule";';

/** The kind of each class declaration of `code`, in source order. */
function kinds(...code: string[]): (HostKind | null)[] {
	return visitCode<HostKind | null>(lines(...code), "jwt.strategy.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(hostKind(context.sourceCode, node));
		}
	}));
}

describe(hostKind, () => {
	describe("a class that extends the result of PassportStrategy of @nestjs/passport", () => {
		it.each([
			["a strategy alone", "PassportStrategy(Strategy)"],
			["a strategy and a name", 'PassportStrategy(Strategy, "jwt")'],
			["a call in parentheses", "(PassportStrategy(Strategy))"],
			["a call under a type assertion", "(PassportStrategy(Strategy) as typeof Strategy)"]
		])("is a strategy for %s", (_, base) => {
			expect.assertions(1);

			expect(kinds(PASSPORT, `class JwtStrategy extends ${base} {}`)).toStrictEqual(["strategy"]);
		});

		it("is a strategy under an alias and under a namespace", () => {
			expect.assertions(1);

			const found = kinds(
				'import { PassportStrategy as Mixin } from "@nestjs/passport";',
				'import * as passport from "@nestjs/passport";',
				"class JwtStrategy extends Mixin(Strategy) {}",
				"class LocalStrategy extends passport.PassportStrategy(Strategy) {}"
			);

			expect(found).toStrictEqual(["strategy", "strategy"]);
		});

		it("is a strategy when it has scheduled methods too", () => {
			expect.assertions(1);

			const found = kinds(
				PASSPORT,
				SCHEDULE,
				"class JwtStrategy extends PassportStrategy(Strategy) {",
				"	@Cron('0 * * * *')",
				"	rotate() {}",
				"}"
			);

			expect(found).toStrictEqual(["strategy"]);
		});
	});

	describe("a class with a scheduled method of @nestjs/schedule", () => {
		it.each([["@Cron('0 * * * *')"], ["@Interval(1000)"], ["@Timeout(1000)"], ["@Interval('cleanup', 1000)"]])(
			"is a schedule host for %s",
			(decorator) => {
				expect.assertions(1);

				expect(kinds(SCHEDULE, "class CleanupJob {", `	${decorator}`, "	purge() {}", "}")).toStrictEqual([
					"schedule"
				]);
			}
		);

		it("is a schedule host under an alias and under a namespace", () => {
			expect.assertions(1);

			const found = kinds(
				'import { Cron as Scheduled } from "@nestjs/schedule";',
				'import * as schedule from "@nestjs/schedule";',
				"class CleanupJob {",
				"	@Scheduled('0 * * * *')",
				"	purge() {}",
				"}",
				"class ReportsJob {",
				"	@schedule.Interval(1000)",
				"	send() {}",
				"}"
			);

			expect(found).toStrictEqual(["schedule", "schedule"]);
		});

		it("is a schedule host for a decorated method among others", () => {
			expect.assertions(1);

			const found = kinds(
				SCHEDULE,
				"class CleanupJob {",
				"	count = 0;",
				"	list() {}",
				"	@Timeout(1000)",
				"	purge() {}",
				"}"
			);

			expect(found).toStrictEqual(["schedule"]);
		});
	});

	describe("a class no integration registers once", () => {
		it.each([
			["a class without base or decorated method", ["class Users {", "	find() {}", "}"]],
			["a class that extends a name", [PASSPORT, "class JwtStrategy extends BaseStrategy {}"]],
			[
				"a class that extends a strategy class",
				[PASSPORT, "class Base extends PassportStrategy(Strategy) {}", "class JwtStrategy extends Base {}"]
			],
			[
				"a PassportStrategy of another package",
				[
					'import { PassportStrategy } from "./passport";',
					"class JwtStrategy extends PassportStrategy(Strategy) {}"
				]
			],
			["a PassportStrategy that is not called", [PASSPORT, "class JwtStrategy extends PassportStrategy {}"]],
			[
				"a type-only import of PassportStrategy",
				[
					'import type { PassportStrategy } from "@nestjs/passport";',
					"class JwtStrategy extends PassportStrategy(Strategy) {}"
				]
			],
			[
				"a Cron of another package",
				[
					'import { Cron } from "./schedule";',
					"class CleanupJob {",
					"	@Cron('0 * * * *')",
					"	purge() {}",
					"}"
				]
			],
			[
				"a scheduled static method",
				[SCHEDULE, "class CleanupJob {", "	@Cron('0 * * * *')", "	static purge() {}", "}"]
			],
			[
				"another decorator of @nestjs/schedule",
				[
					'import { SchedulerRegistryHook } from "@nestjs/schedule";',
					"class CleanupJob {",
					"	@SchedulerRegistryHook()",
					"	purge() {}",
					"}"
				]
			]
		])("is no host for %s", (_, code) => {
			expect.assertions(1);

			expect(kinds(...code).at(-1)).toBeNull();
		});

		it("is no host for the class that only holds a scheduled class", () => {
			expect.assertions(1);

			const found = kinds(
				SCHEDULE,
				"class Factory {",
				"	build() {",
				"		class CleanupJob {",
				"			@Interval(1000)",
				"			purge() {}",
				"		}",
				"",
				"		return CleanupJob;",
				"	}",
				"}"
			);

			expect(found).toStrictEqual([null, "schedule"]);
		});
	});
});

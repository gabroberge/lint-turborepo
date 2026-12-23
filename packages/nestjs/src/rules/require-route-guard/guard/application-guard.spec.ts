import { describe, expect, it } from "vitest";

import { applicationsOf } from "../testing/applications-of";
import type { GuardCoverage } from "./application-guard";
import { applicationGuard } from "./application-guard";

const PROVIDED = "@Module({ providers: [{ provide: APP_GUARD, useClass: AuthGuard }] })";

const UNREADABLE = "@Module({ providers: build() })";

const BARE = "@Module({})";

const REGISTERED = "app.useGlobalGuards(new AuthGuard());";

const CONDITIONAL = "if (enabled) { app.useGlobalGuards(new AuthGuard()); }";

/** The coverage of the application created from a module under `decorator`, on which `statement` runs. */
function guard(decorator: string, statement = ""): GuardCoverage {
	const [application] = applicationsOf(
		decorator,
		"class AppModule {}",
		"export async function main(): Promise<void> {",
		"	const app = await NestFactory.create(AppModule);",
		statement,
		"	await app.listen(3000);",
		"}"
	);
	if (application === undefined) {
		throw new Error("guard: the code creates no application");
	}

	return applicationGuard(application);
}

describe(applicationGuard, { timeout: 60_000 }, () => {
	describe("an application with a global guard", () => {
		it.each([
			["a module provides APP_GUARD", PROVIDED, ""],
			["a module provides APP_GUARD and the bootstrap code cannot be followed", PROVIDED, "register(app);"],
			["the bootstrap code always registers one", BARE, REGISTERED],
			["the bootstrap code always registers one and a module cannot be read", UNREADABLE, REGISTERED]
		])("is covered when %s", (_, decorator, statement) => {
			expect.assertions(1);

			expect(guard(decorator, statement)).toBe("covered");
		});
	});

	describe("an application read in full that registers none", () => {
		it("is uncovered", () => {
			expect.assertions(1);

			expect(guard(BARE)).toBe("uncovered");
		});
	});

	describe("an application that may register one", () => {
		it.each([
			["a module cannot be read", UNREADABLE, ""],
			["the bootstrap code registers one under a condition", BARE, CONDITIONAL],
			["the application is passed to a function without a body", BARE, "register(app);"]
		])("is unknown when %s", (_, decorator, statement) => {
			expect.assertions(1);

			expect(guard(decorator, statement)).toBe("unknown");
		});
	});
});

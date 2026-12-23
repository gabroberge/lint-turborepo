import { describe, expect, it } from "vitest";

import { coverage } from "../../../application-bootstrap";
import { applicationsOf } from "../testing/applications-of";
import { globalGuardEvidence } from "./global-guard-evidence";

const DECLARATIONS = [
	"@Module({})",
	"class AppModule {}",
	"function setup(app: INestApplication): void {",
	"	app.useGlobalGuards(new AuthGuard());",
	"}",
	"function idle(app: INestApplication): void {",
	"	app.enableCors();",
	"}"
];

/** Whether the application `code` creates from `AppModule` registers a global guard on every run. */
function registered(...code: string[]): string {
	const [application] = applicationsOf(...DECLARATIONS, ...code);
	if (application === undefined) {
		throw new Error("registered: the code creates no application");
	}

	return coverage(application.trace(), globalGuardEvidence);
}

/** The same for an application held by `app`, on which `statements` run before it listens. */
function registeredBy(...statements: string[]): string {
	return registered(
		"export async function main(): Promise<void> {",
		"	const app = await NestFactory.create(AppModule);",
		...statements,
		"	await app.listen(3000);",
		"}"
	);
}

describe(globalGuardEvidence, { timeout: 60_000 }, () => {
	describe("useGlobalGuards() called with a guard on every run", () => {
		it.each([
			["a call on the application", ["app.useGlobalGuards(new AuthGuard());"]],
			["a call with several guards", ["app.useGlobalGuards(new AuthGuard(), new AuthGuard());"]],
			["a call chained after another method", ["app.enableShutdownHooks().useGlobalGuards(new AuthGuard());"]],
			["a call in a function the application is passed to", ["setup(app);"]],
			[
				"a call in each branch of a condition",
				["if (enabled) {", "	app.useGlobalGuards(new AuthGuard());", "} else {", "	setup(app);", "}"]
			]
		])("is always registered by %s", (_, statements) => {
			expect.assertions(1);

			expect(registeredBy(...statements)).toBe("always");
		});
	});

	describe("code that registers no guard", () => {
		it.each([
			["no call", []],
			["a call without arguments", ["app.useGlobalGuards();"]],
			["other methods", ["app.enableCors();", "app.useGlobalPipes();"]],
			["a function that registers none", ["idle(app);"]],
			["a callback that registers none", ["queueMicrotask(() => {", "	void app.close();", "});"]]
		])("is never registered with %s", (_, statements) => {
			expect.assertions(1);

			expect(registeredBy(...statements)).toBe("never");
		});
	});

	describe("a guard registered under a condition", () => {
		it.each([
			["a conditional call", ["if (enabled) {", "	app.useGlobalGuards(new AuthGuard());", "}"]],
			["a conditional call of a function that registers one", ["if (enabled) {", "	setup(app);", "}"]]
		])("is conditional for %s", (_, statements) => {
			expect.assertions(1);

			expect(registeredBy(...statements)).toBe("conditional");
		});
	});

	describe("a guard that may be registered where it cannot be established", () => {
		it.each([
			["a call in a callback", ["queueMicrotask(() => {", "	app.useGlobalGuards(new AuthGuard());", "});"]],
			["a callback that passes the application on", ["queueMicrotask(() => {", "	setup(app);", "});"]],
			["a function without a body", ["register(app);"]]
		])("is unknown for %s", (_, statements) => {
			expect.assertions(1);

			expect(registeredBy(...statements)).toBe("unknown");
		});

		it("is unknown for an application received in a promise callback", () => {
			expect.assertions(1);

			const found = registered(
				"export function main(): void {",
				"	void NestFactory.create(AppModule).then((app) => app.useGlobalGuards(new AuthGuard()));",
				"}"
			);

			expect(found).toBe("unknown");
		});

		it("is unknown for an application the code returns", () => {
			expect.assertions(1);

			const found = registered(
				"export function main(): unknown {",
				"	return NestFactory.create(AppModule);",
				"}"
			);

			expect(found).toBe("unknown");
		});
	});
});

import { describe, expect, it } from "vitest";

import { applicationsOf } from "../testing/applications-of";
import { appGuardRegistration } from "./app-guard-registration";
import type { Presence } from "./presence";

/** What the application created from `AppModule` registers, `code` declaring the modules. */
function registration(...code: string[]): Presence {
	const [application] = applicationsOf(...code, "export const application = NestFactory.create(AppModule);");
	if (application === undefined) {
		throw new Error("registration: the code creates no application");
	}

	return appGuardRegistration(application.modules);
}

describe(appGuardRegistration, { timeout: 60_000 }, () => {
	describe("an application with a provider under APP_GUARD of @nestjs/core", () => {
		it.each([
			["useClass", "{ provide: APP_GUARD, useClass: AuthGuard }"],
			["useValue", "{ provide: APP_GUARD, useValue: new AuthGuard() }"],
			["useFactory", "{ provide: APP_GUARD, useFactory: () => new AuthGuard() }"],
			["useExisting", "{ provide: APP_GUARD, useExisting: AuthGuard }"]
		])("is present with %s", (_, provider) => {
			expect.assertions(1);

			expect(registration(`@Module({ providers: [${provider}] })`, "class AppModule {}")).toBe("present");
		});

		it("is present in a module two imports below the root", () => {
			expect.assertions(1);

			const found = registration(
				"@Module({ providers: [{ provide: APP_GUARD, useClass: AuthGuard }] })",
				"class AuthModule {}",
				"@Module({ imports: [AuthModule] })",
				"class SecurityModule {}",
				"@Module({ imports: [SecurityModule] })",
				"class AppModule {}"
			);

			expect(found).toBe("present");
		});

		it("is present whatever else cannot be read", () => {
			expect.assertions(1);

			const found = registration(
				"@Module({ imports: build(), providers: [{ provide: APP_GUARD, useClass: AuthGuard }] })",
				"class AppModule {}"
			);

			expect(found).toBe("present");
		});
	});

	describe("an application whose modules were all read and register none", () => {
		it.each([
			["no provider", "@Module({})"],
			[
				"a class and another global enhancer",
				"@Module({ providers: [AuthGuard, { provide: APP_PIPE, useClass: AuthGuard }] })"
			],
			[
				"a provider under a string of that name",
				'@Module({ providers: [{ provide: "APP_GUARD", useClass: AuthGuard }] })'
			]
		])("is absent with %s", (_, decorator) => {
			expect.assertions(1);

			expect(registration(decorator, "class AppModule {}")).toBe("absent");
		});
	});

	describe("an application with a part that cannot be read", () => {
		it.each([
			["providers a call builds", "@Module({ providers: build() })"],
			["a spread in providers", "@Module({ providers: [AuthGuard, ...build()] })"],
			["a provider a call returns", "@Module({ providers: [build()] })"],
			["imports a call builds", "@Module({ imports: build() })"],
			["a conditional import", "@Module({ imports: [enabled ? AuthGuard : AuthGuard] })"]
		])("is unknown with %s", (_, decorator) => {
			expect.assertions(1);

			expect(registration(decorator, "class AppModule {}")).toBe("unknown");
		});
	});
});

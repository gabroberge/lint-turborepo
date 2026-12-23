import ts from "typescript";
import { describe, expect, it } from "vitest";

import { programModuleIndex } from "../module-index";
import type { ModuleEntry, TokenIdentity } from "../module-metadata";
import { declarationToken } from "../module-metadata";
import { tokenName } from "../testing/token-name";
import { typedCode } from "../testing/typed-code";
import { applicationModules } from "./application-modules";

interface Reached {
	complete: boolean;
	/** Each module as `Name: providers`, the providers being the names of the tokens its metadata provides. */
	modules: string[];
}

const SOURCE = typedCode(
	'import { forwardRef, Module } from "@nestjs/common";',
	'import { ScheduleModule } from "@nestjs/schedule";',
	"class Clock {}",
	"class Mailer {}",
	"class Audit {}",
	"declare function buildImports(): never[];",
	"declare const enabled: boolean;",
	"@Module({ providers: [Clock] })",
	"export class LeafModule {}",
	"@Module({ imports: [LeafModule], providers: [Mailer] })",
	"export class MailModule {",
	"	static forRoot(): unknown {",
	"		return { module: MailModule, imports: [AuditModule], providers: [Audit] };",
	"	}",
	"}",
	"@Module({ providers: [Audit] })",
	"export class AuditModule {}",
	"@Module({ imports: [MailModule, forwardRef(() => CycleModule)] })",
	"export class StaticModule {}",
	"@Module({ imports: [StaticModule] })",
	"export class CycleModule {}",
	"@Module({ imports: [MailModule.forRoot()] })",
	"export class DynamicModule {}",
	"@Module({ imports: [StaticModule, MailModule.forRoot()] })",
	"export class BothModule {}",
	"@Module({ imports: [ScheduleModule, ScheduleModule.forRoot(), LeafModule] })",
	"export class PackageModule {}",
	"@Module({ imports: buildImports() })",
	"export class ComputedModule {}",
	"@Module({ imports: [LeafModule, enabled ? MailModule : AuditModule] })",
	"export class ConditionalModule {}",
	"@Module({ imports: [LeafModule, Clock] })",
	"export class MisplacedModule {}",
	"@Module({ imports: [ComputedModule, LeafModule] })",
	"export class NestedModule {}"
);

function classToken(name: string): TokenIdentity {
	const declaration = SOURCE.declarationOf(name);
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error(`${name} is not a named class`);
	}

	return declarationToken(declaration.name);
}

/** What an application whose root is the module class `name` reaches. */
function reached(name: string): Reached {
	return reachedFrom({ kind: "reference", token: classToken(name) });
}

/** What an application whose root is `entry` reaches in the source. */
function reachedFrom(entry: ModuleEntry): Reached {
	const application = applicationModules(programModuleIndex(ts, SOURCE.program), entry);

	return {
		complete: application.complete,
		modules: application.modules.map((reachedModule) => {
			const provided = reachedModule.metadata.providers.entries.map((provider) => {
				if (provider.kind === "unknown") {
					return "?";
				}

				return tokenName(provider.token);
			});

			return `${tokenName(reachedModule.module.token)}: ${provided.join(", ")}`;
		})
	};
}

describe(applicationModules, { timeout: 60_000 }, () => {
	describe("a root whose imports are module classes of the project", () => {
		it("gives the root first, then each module reached at any depth", () => {
			expect.assertions(1);

			expect(reached("MailModule")).toStrictEqual({
				complete: true,
				modules: ["MailModule: Mailer", "LeafModule: Clock"]
			});
		});

		it("follows a forward reference and gives each module of a cycle once", () => {
			expect.assertions(1);

			expect(reached("CycleModule")).toStrictEqual({
				complete: true,
				modules: ["CycleModule: ", "StaticModule: ", "MailModule: Mailer", "LeafModule: Clock"]
			});
		});
	});

	describe("a module imported through a call of one of its static methods", () => {
		it("has the metadata its static methods return, and the imports of that metadata are followed", () => {
			expect.assertions(1);

			expect(reached("DynamicModule")).toStrictEqual({
				complete: true,
				modules: ["DynamicModule: ", "MailModule: Mailer, Audit", "LeafModule: Clock", "AuditModule: Audit"]
			});
		});

		it("keeps that metadata when the module is imported by name as well", () => {
			expect.assertions(1);

			expect(reached("BothModule").modules).toContain("MailModule: Mailer, Audit");
		});

		it("is read the same way as the root of the application", () => {
			expect.assertions(1);

			const root: ModuleEntry = { kind: "dynamic-module", method: "forRoot", token: classToken("MailModule") };

			expect(reachedFrom(root)).toStrictEqual({
				complete: true,
				modules: ["MailModule: Mailer, Audit", "LeafModule: Clock", "AuditModule: Audit"]
			});
		});
	});

	describe("a module of an installed package", () => {
		it("is left out, by name or through a static method, and the application stays complete", () => {
			expect.assertions(1);

			expect(reached("PackageModule")).toStrictEqual({
				complete: true,
				modules: ["PackageModule: ", "LeafModule: Clock"]
			});
		});
	});

	describe("imports that cannot be read as modules", () => {
		it.each([
			["an imports array a call builds", "ComputedModule", ["ComputedModule: "]],
			["a conditional entry", "ConditionalModule", ["ConditionalModule: ", "LeafModule: Clock"]],
			["a class that is not a module", "MisplacedModule", ["MisplacedModule: ", "LeafModule: Clock"]],
			[
				"an unreadable array below the root",
				"NestedModule",
				["NestedModule: ", "ComputedModule: ", "LeafModule: Clock"]
			]
		])("make the application incomplete for %s, and keep what was reached", (_, root, modules) => {
			expect.assertions(1);

			expect(reached(root)).toStrictEqual({ complete: false, modules });
		});

		it("reach nothing from an unknown root", () => {
			expect.assertions(1);

			expect(reachedFrom({ kind: "unknown" })).toStrictEqual({ complete: false, modules: [] });
		});

		it("reach nothing from a root that is a class without @Module", () => {
			expect.assertions(1);

			expect(reached("Clock")).toStrictEqual({ complete: false, modules: [] });
		});
	});
});

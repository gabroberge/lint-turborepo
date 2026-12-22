import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { injectionSites } from "../../../injection-site";
import { unwrappedForwardRefType } from "./unwrapped-forward-ref-type";

const COMMON_IMPORT = 'import { forwardRef, Inject, Optional } from "@nestjs/common";';
const PROFILE_IMPORT = 'import { ProfileService } from "./profile.service";';

/** The name found for each site of `UsersService`, with the members `body`, after `declarations`. */
function found(declarations: string[], ...body: string[]): (string | null)[] {
	const code = lines(...declarations, "class UsersService {", ...body, "}");

	return visitCode<string | null>(code, "users.service.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const site of injectionSites(node)) {
				collect(unwrappedForwardRefType(context.sourceCode, site)?.name ?? null);
			}
		}
	}));
}

function foundForParameter(parameter: string, ...declarations: string[]): (string | null)[] {
	return found(declarations, `\tconstructor(${parameter}) {}`);
}

describe(unwrappedForwardRefType, () => {
	describe("when the site is typed as the class its forwardRef() defers", () => {
		it.each([
			["a plain parameter", "@Inject(forwardRef(() => ProfileService)) profiles: ProfileService"],
			[
				"a parameter property",
				"@Inject(forwardRef(() => ProfileService)) private readonly profiles: ProfileService"
			],
			["an optional parameter", "@Inject(forwardRef(() => ProfileService)) profiles?: ProfileService"],
			[
				"a parameter with other decorators",
				"@Optional() @Inject(forwardRef(() => ProfileService)) p: ProfileService"
			],
			[
				"a callback with a return statement",
				"@Inject(forwardRef(() => { return ProfileService; })) p: ProfileService"
			]
		])("returns the type name of %s", (_, parameter) => {
			expect.assertions(1);

			expect(foundForParameter(parameter, COMMON_IMPORT, PROFILE_IMPORT)).toStrictEqual(["ProfileService"]);
		});

		it("returns the type name of a property", () => {
			expect.assertions(1);

			const names = found(
				[COMMON_IMPORT, PROFILE_IMPORT],
				"\t@Inject(forwardRef(() => ProfileService))",
				"\tprofiles!: ProfileService;"
			);

			expect(names).toStrictEqual(["ProfileService"]);
		});

		it("returns the type name of a type with type arguments", () => {
			expect.assertions(1);

			const names = foundForParameter(
				"@Inject(forwardRef(() => Repository)) users: Repository<User>",
				COMMON_IMPORT,
				'import { Repository } from "./repository";'
			);

			expect(names).toStrictEqual(["Repository"]);
		});

		it.each([
			[
				"aliases",
				'import { forwardRef as lazy, Inject as Token } from "@nestjs/common";',
				"@Token(lazy(() => ProfileService))"
			],
			[
				"a namespace import",
				'import * as nest from "@nestjs/common";',
				"@nest.Inject(nest.forwardRef(() => ProfileService))"
			]
		])("follows %s of Inject and forwardRef", (_, declaration, decorator) => {
			expect.assertions(1);

			const names = foundForParameter(`${decorator} profiles: ProfileService`, declaration, PROFILE_IMPORT);

			expect(names).toStrictEqual(["ProfileService"]);
		});
	});

	describe("when the type is not the deferred class", () => {
		it.each([
			["a wrapper alias", "WrapperType<ProfileService>"],
			["another class", "AccountService"],
			["a union", "ProfileService | undefined"],
			["a member of a namespace", "services.ProfileService"]
		])("returns null for %s", (_, type) => {
			expect.assertions(1);

			const names = foundForParameter(
				`@Inject(forwardRef(() => ProfileService)) profiles: ${type}`,
				COMMON_IMPORT,
				PROFILE_IMPORT
			);

			expect(names).toStrictEqual([null]);
		});

		it("returns null without a type", () => {
			expect.assertions(1);

			const names = foundForParameter(
				"@Inject(forwardRef(() => ProfileService)) profiles",
				COMMON_IMPORT,
				PROFILE_IMPORT
			);

			expect(names).toStrictEqual([null]);
		});
	});

	describe("when the name is not bound to a value import", () => {
		it.each([
			["a type-only declaration", 'import type { ProfileService } from "./profile.service";'],
			["an inline type specifier", 'import { type ProfileService } from "./profile.service";'],
			["a class declared in the file", "class ProfileService {}"],
			["a name the file does not declare", ""]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			const names = foundForParameter(
				"@Inject(forwardRef(() => ProfileService)) profiles: ProfileService",
				COMMON_IMPORT,
				declaration
			);

			expect(names).toStrictEqual([null]);
		});
	});

	describe("when no @Inject(forwardRef()) defers the type", () => {
		it.each([
			["no decorator", "profiles: ProfileService"],
			["a direct token", "@Inject(ProfileService) profiles: ProfileService"],
			["@Inject() without a token", "@Inject() profiles: ProfileService"],
			["a forwardRef() of another class", "@Inject(forwardRef(() => AccountService)) profiles: ProfileService"],
			[
				"a forwardRef() of a namespace member",
				"@Inject(forwardRef(() => services.ProfileService)) p: ProfileService"
			],
			["a callback defined elsewhere", "@Inject(forwardRef(resolveProfiles)) profiles: ProfileService"],
			[
				"a forwardRef() under another decorator",
				"@Lazy(forwardRef(() => ProfileService)) profiles: ProfileService"
			]
		])("returns null for %s", (_, parameter) => {
			expect.assertions(1);

			expect(foundForParameter(parameter, COMMON_IMPORT, PROFILE_IMPORT)).toStrictEqual([null]);
		});

		it.each([
			["a forwardRef of another package", 'import { forwardRef } from "@angular/core";'],
			["a local forwardRef", "const forwardRef = <T>(resolve: () => T): T => resolve();"]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			const names = foundForParameter(
				"@Inject(forwardRef(() => ProfileService)) profiles: ProfileService",
				'import { Inject } from "@nestjs/common";',
				declaration,
				PROFILE_IMPORT
			);

			expect(names).toStrictEqual([null]);
		});

		it("returns null for an Inject of another package", () => {
			expect.assertions(1);

			const names = foundForParameter(
				"@Inject(forwardRef(() => ProfileService)) profiles: ProfileService",
				'import { forwardRef } from "@nestjs/common";',
				'import { Inject } from "@nestjs/microservices";',
				PROFILE_IMPORT
			);

			expect(names).toStrictEqual([null]);
		});
	});
});

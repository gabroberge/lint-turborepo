import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noUnwrappedForwardRefTypeRule } from "./no-unwrapped-forward-ref-type";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-unwrapped-forward-ref-type";

const COMMON_IMPORT = 'import { forwardRef, Inject, Injectable } from "@nestjs/common";';
const PROFILE_IMPORT = 'import { ProfileService } from "./profile.service";';

const UNWRAPPED_PROFILE =
	"The type `ProfileService` is emitted as decorator metadata and can be read before its module has initialized, in an ES module build or one compiled with SWC. Wrap it in a type alias, `WrapperType<ProfileService>`, so that only the `forwardRef()` refers to the class.";

const PROFILE_PARAMETER =
	"\tconstructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: ProfileService) {}";

const WRAPPED_PARAMETER =
	"\tconstructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: WrapperType<ProfileService>) {}";

/** A file with the injectable `UsersService` whose body is `members`, after `declarations`. */
function serviceFile(members: string[], declarations: string[] = [COMMON_IMPORT, PROFILE_IMPORT]): string {
	return lines(...declarations, "", "@Injectable()", "export class UsersService {", ...members, "}");
}

describe("no-unwrapped-forward-ref-type", () => {
	describe("meta", () => {
		it("is an error by default", () => {
			expect.assertions(1);

			expect(noUnwrappedForwardRefTypeRule.defaultSeverity).toBe("error");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(noUnwrappedForwardRefTypeRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noUnwrappedForwardRefTypeRule.meta?.fixable).toBeUndefined();
			expect(noUnwrappedForwardRefTypeRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a forwardRef() injection is typed as the deferred class", () => {
		it("reports the type of a constructor parameter, without fixing it", () => {
			expect.assertions(2);

			const code = serviceFile([PROFILE_PARAMETER]);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					column: 83,
					endColumn: 97,
					line: 6,
					message: UNWRAPPED_PROFILE,
					messageId: "unwrappedType",
					ruleId: RULE_ID
				}
			]);
			expect(result.output).toBe(code);
		});

		it("reports the type of a property", () => {
			expect.assertions(1);

			const code = serviceFile([
				"\t@Inject(forwardRef(() => ProfileService))",
				"\tprivate readonly profiles!: ProfileService;"
			]);

			expect(lint(code).messages).toMatchObject([{ line: 7, message: UNWRAPPED_PROFILE, ruleId: RULE_ID }]);
		});

		it("reports a type with type arguments", () => {
			expect.assertions(1);

			const code = serviceFile(
				["\tconstructor(@Inject(forwardRef(() => Repository)) private readonly users: Repository<User>) {}"],
				[COMMON_IMPORT, 'import { Repository } from "./repository";']
			);

			expect(lint(code).messages).toMatchObject([
				{ message: expect.stringContaining("The type `Repository` is emitted") as string, ruleId: RULE_ID }
			]);
		});

		it("reports each injection", () => {
			expect.assertions(1);

			const code = serviceFile(
				[
					"\tconstructor(",
					"\t\t@Inject(forwardRef(() => ProfileService)) private readonly profiles: ProfileService,",
					"\t\t@Inject(forwardRef(() => TeamsService)) private readonly teams: TeamsService",
					"\t) {}"
				],
				[COMMON_IMPORT, PROFILE_IMPORT, 'import { TeamsService } from "./teams.service";']
			);

			expect(lint(code).messages).toMatchObject([
				{ line: 8, message: UNWRAPPED_PROFILE },
				{ line: 9, message: expect.stringContaining("`WrapperType<TeamsService>`") as string }
			]);
		});

		it("reports a class without a decorator of its own", () => {
			expect.assertions(1);

			const code = lines(
				COMMON_IMPORT,
				PROFILE_IMPORT,
				"",
				"export class UsersService {",
				PROFILE_PARAMETER,
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ message: UNWRAPPED_PROFILE, ruleId: RULE_ID }]);
		});

		it("reports Inject and forwardRef read from a namespace import", () => {
			expect.assertions(1);

			const code = serviceFile(
				["\tconstructor(@nest.Inject(nest.forwardRef(() => ProfileService)) profiles: ProfileService) {}"],
				[
					'import * as nest from "@nestjs/common";',
					'import { Injectable } from "@nestjs/common";',
					PROFILE_IMPORT
				]
			);

			expect(lint(code).messages).toMatchObject([{ message: UNWRAPPED_PROFILE, ruleId: RULE_ID }]);
		});
	});

	describe("when the injection is typed otherwise", () => {
		it.each([
			["a wrapper alias", "WrapperType<ProfileService>"],
			["a wrapper of another package", "Relation<ProfileService>"],
			["an interface", "ProfilePort"]
		])("accepts %s", (_, type) => {
			expect.assertions(1);

			const code = serviceFile([
				`\tconstructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: ${type}) {}`
			]);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("accepts a type-only import of the class under another name", () => {
			expect.assertions(1);

			const code = serviceFile(
				["\tconstructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: Profiles) {}"],
				[COMMON_IMPORT, PROFILE_IMPORT, 'import type { ProfileService as Profiles } from "./profile.service";']
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the type name is not a value import", () => {
		it.each([
			["a type-only import", 'import type { ProfileService } from "./profile.service";'],
			["a class declared in the file", "class ProfileService {}"]
		])("accepts %s", (_, declaration) => {
			expect.assertions(1);

			const code = serviceFile([PROFILE_PARAMETER], [COMMON_IMPORT, declaration]);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the injection does not go through forwardRef()", () => {
		it.each([
			["a direct token", "\tconstructor(@Inject(ProfileService) private readonly profiles: ProfileService) {}"],
			["an injection by type", "\tconstructor(private readonly profiles: ProfileService) {}"],
			[
				"a forwardRef() of another class",
				"\tconstructor(@Inject(forwardRef(() => AccountService)) private readonly profiles: ProfileService) {}"
			]
		])("accepts %s", (_, member) => {
			expect.assertions(1);

			expect(lint(serviceFile([member])).messages).toStrictEqual([]);
		});

		it("accepts a forwardRef that is not the export of @nestjs/common", () => {
			expect.assertions(1);

			const code = serviceFile(
				[PROFILE_PARAMETER],
				[
					'import { Inject, Injectable } from "@nestjs/common";',
					'import { forwardRef } from "@angular/core";',
					PROFILE_IMPORT
				]
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a constructor parameter", [PROFILE_PARAMETER]],
			[
				"a property",
				["\t@Inject(forwardRef(() => ProfileService))", "\tprivate readonly profiles!: ProfileService;"]
			]
		])("reports the type of %s and fixes nothing", (_, members) => {
			expect.assertions(2);

			const code = serviceFile(members);
			const result = lintWithOxlint("no-unwrapped-forward-ref-type", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a wrapper alias", serviceFile([WRAPPED_PARAMETER])],
			[
				"a type-only import",
				serviceFile(
					[PROFILE_PARAMETER],
					[COMMON_IMPORT, 'import type { ProfileService } from "./profile.service";']
				)
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-unwrapped-forward-ref-type", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});

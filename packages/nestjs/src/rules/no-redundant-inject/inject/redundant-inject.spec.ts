import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { injectionSites } from "../../../injection-site";
import type { RedundantInject } from "./redundant-inject";
import { redundantInject } from "./redundant-inject";

interface Found {
	decorator: string;
	removable: boolean;
}

const COMMON_IMPORT = 'import { Inject, Optional } from "@nestjs/common";';
const USERS_IMPORT = 'import { UsersService } from "./users.service";';

function asFound(sourceCode: SourceCode, redundant: RedundantInject | null): Found | null {
	if (redundant === null) {
		return null;
	}

	return { decorator: sourceCode.getText(redundant.decorator), removable: redundant.removable };
}

/** What is found for each site of `UsersFacade`, with the members `body`, after `declarations`. */
function found(declarations: string[], ...body: string[]): (Found | null)[] {
	const code = lines(...declarations, "class UsersFacade {", ...body, "}");

	return visitCode<Found | null>(code, "users.facade.ts", (context, collect) => ({
		ClassDeclaration(node) {
			if (node.id?.name !== "UsersFacade") {
				return;
			}

			for (const site of injectionSites(node)) {
				collect(asFound(context.sourceCode, redundantInject(context.sourceCode, site)));
			}
		}
	}));
}

function foundForParameter(parameter: string, ...declarations: string[]): (Found | null)[] {
	return found(declarations, `\tconstructor(${parameter}) {}`);
}

describe(redundantInject, () => {
	describe("when @Inject() names the type of the site", () => {
		it.each([
			["a plain parameter", "@Inject(UsersService) users: UsersService"],
			["a parameter property", "@Inject(UsersService) private readonly users: UsersService"],
			["a parameter with a default value", "@Inject(UsersService) users: UsersService = fallback"]
		])("returns the decorator of %s", (_, parameter) => {
			expect.assertions(1);

			expect(foundForParameter(parameter, COMMON_IMPORT, USERS_IMPORT)).toStrictEqual([
				{ decorator: "@Inject(UsersService)", removable: true }
			]);
		});

		it("returns the decorator of a type with type arguments", () => {
			expect.assertions(1);

			const sites = foundForParameter(
				"@Inject(Repository) users: Repository<User>",
				COMMON_IMPORT,
				'import { Repository } from "typeorm";'
			);

			expect(sites).toStrictEqual([{ decorator: "@Inject(Repository)", removable: true }]);
		});

		it("returns the decorator among others", () => {
			expect.assertions(1);

			const sites = foundForParameter(
				"@Optional() @Inject(UsersService) users: UsersService",
				COMMON_IMPORT,
				USERS_IMPORT
			);

			expect(sites).toStrictEqual([{ decorator: "@Inject(UsersService)", removable: true }]);
		});

		it.each([
			["an alias", 'import { Inject as Token } from "@nestjs/common";', "@Token(UsersService)"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.Inject(UsersService)"]
		])("follows %s of Inject", (_, declaration, decorator) => {
			expect.assertions(1);

			const sites = foundForParameter(`${decorator} users: UsersService`, declaration, USERS_IMPORT);

			expect(sites).toStrictEqual([{ decorator, removable: true }]);
		});

		it("is removable for a class declared in the file", () => {
			expect.assertions(1);

			const sites = foundForParameter(
				"@Inject(UsersService) users: UsersService",
				COMMON_IMPORT,
				"class UsersService {}"
			);

			expect(sites).toStrictEqual([{ decorator: "@Inject(UsersService)", removable: true }]);
		});

		it("is not removable for a name the file does not declare", () => {
			expect.assertions(1);

			const sites = foundForParameter("@Inject(UsersService) users: UsersService", COMMON_IMPORT);

			expect(sites).toStrictEqual([{ decorator: "@Inject(UsersService)", removable: false }]);
		});

		it("returns the decorator of a property", () => {
			expect.assertions(1);

			const sites = found([COMMON_IMPORT, USERS_IMPORT], "\t@Inject(UsersService)", "\tusers!: UsersService;");

			expect(sites).toStrictEqual([{ decorator: "@Inject(UsersService)", removable: true }]);
		});
	});

	describe("when the type does not give the token", () => {
		it.each([
			["a type-only import", ['import { type UsersService } from "./users.service";']],
			["an interface beside a constant", ["interface UsersService {}", "const UsersService = Symbol();"]]
		])("returns null for %s", (_, declarations) => {
			expect.assertions(1);

			const sites = foundForParameter(
				"@Inject(UsersService) users: UsersService",
				COMMON_IMPORT,
				...declarations
			);

			expect(sites).toStrictEqual([null]);
		});
	});

	describe("when no @Inject() names the type", () => {
		it.each([
			["no decorator", "users: UsersService"],
			["@Inject() without a token", "@Inject() users: UsersService"],
			["another token", "@Inject(USERS) users: UsersService"],
			["a forward reference", "@Inject(forwardRef(() => UsersService)) users: UsersService"],
			["a member of a namespace", "@Inject(services.UsersService) users: services.UsersService"],
			["a second argument", "@Inject(UsersService, extra) users: UsersService"],
			["a type that wraps the name", "@Inject(UsersService) users: UsersService | undefined"],
			["no type", "@Inject(UsersService) users"]
		])("returns null for %s", (_, parameter) => {
			expect.assertions(1);

			expect(foundForParameter(parameter, COMMON_IMPORT, USERS_IMPORT)).toStrictEqual([null]);
		});

		it.each([
			["another NestJS package", 'import { Inject } from "@nestjs/microservices";'],
			["a local function", "const Inject = () => () => undefined;"]
		])("returns null for an Inject of %s", (_, declaration) => {
			expect.assertions(1);

			const sites = foundForParameter("@Inject(UsersService) users: UsersService", declaration, USERS_IMPORT);

			expect(sites).toStrictEqual([null]);
		});
	});
});

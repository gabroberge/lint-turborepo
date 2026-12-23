import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typeOnlyReference } from "./type-only-reference";

interface ReferenceSummary {
	local: string;
	name: string;
}

/** The type-only reference of the type of each property of `UsersFacade`, written after `declaration`. */
function references(declaration: string, ...properties: string[]): (ReferenceSummary | null)[] {
	const code = lines(declaration, "class UsersFacade<Local> {", ...properties, "}");

	return visitCode<ReferenceSummary | null>(code, "users.facade.ts", (context, collect) => ({
		PropertyDefinition(node) {
			const reference = typeOnlyReference(context.sourceCode, node.typeAnnotation?.typeAnnotation ?? null);
			if (reference === null) {
				collect(null);

				return;
			}

			collect({
				local: reference.binding.specifier.local.name,
				name: context.sourceCode.getText(reference.name)
			});
		}
	}));
}

describe(typeOnlyReference, () => {
	describe("when the type names a type-only import", () => {
		it.each([
			["a type-only declaration", 'import type { UsersService } from "./users.service";'],
			["an inline type specifier", 'import { type UsersService } from "./users.service";'],
			["a type-only default import", 'import type UsersService from "./users.service";']
		])("returns the binding of %s", (_, declaration) => {
			expect.assertions(1);

			expect(references(declaration, "\tusers!: UsersService;")).toStrictEqual([
				{ local: "UsersService", name: "UsersService" }
			]);
		});

		it("returns the local name of an aliased import", () => {
			expect.assertions(1);

			const found = references(
				'import type { UsersService as Users } from "./users.service";',
				"\tusers!: Users;"
			);

			expect(found).toStrictEqual([{ local: "Users", name: "Users" }]);
		});

		it("returns the name without its type arguments", () => {
			expect.assertions(1);

			const found = references('import type { Repository } from "typeorm";', "\tusers!: Repository<User>;");

			expect(found).toStrictEqual([{ local: "Repository", name: "Repository" }]);
		});

		it("returns the qualified name of a member of a type-only namespace", () => {
			expect.assertions(1);

			const found = references(
				'import type * as services from "./services";',
				"\tusers!: services.UsersService;"
			);

			expect(found).toStrictEqual([{ local: "services", name: "services.UsersService" }]);
		});
	});

	describe("when the type does not name a type-only import", () => {
		it.each([
			["a value import", 'import { UsersService } from "./users.service";', "UsersService"],
			["a value namespace", 'import * as services from "./services";', "services.UsersService"],
			["a type declared in the file", "interface UsersService {}", "UsersService"],
			["a type parameter", 'import type { Local } from "./local";', "Local"],
			["an undeclared name", "", "UsersService"]
		])("returns null for %s", (_, declaration, type) => {
			expect.assertions(1);

			expect(references(declaration, `\tusers!: ${type};`)).toStrictEqual([null]);
		});
	});

	describe("when the type wraps a type-only import", () => {
		it.each([
			["a union", "UsersService | undefined"],
			["an array", "UsersService[]"],
			["a type argument", "Promise<UsersService>"],
			["a type query", "typeof UsersService"]
		])("returns null for %s", (_, type) => {
			expect.assertions(1);

			const found = references('import type { UsersService } from "./users.service";', `\tusers!: ${type};`);

			expect(found).toStrictEqual([null]);
		});
	});

	describe("when there is no type", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(references("", "\tusers = 1;")).toStrictEqual([null]);
		});
	});
});

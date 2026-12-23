import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { annotationForm } from "./annotation-form";

interface FormSummary {
	kind: string;
	nullable?: boolean;
	reference?: string;
}

/** The text of the type the form carries, for the property `users` annotated `type`. */
function carriedType(type: string): string[] {
	const code = `class UsersFacade {\n\tusers!: ${type};\n}\n`;

	return visitCode<string>(code, "users.facade.ts", (context, collect) => ({
		PropertyDefinition(node) {
			const found = annotationForm(node.typeAnnotation?.typeAnnotation ?? null);
			if (found.kind !== "missing") {
				collect(context.sourceCode.getText(found.type));
			}
		}
	}));
}

/** The form of the annotation of the property `users`, written as `annotation`, with the text of its reference. */
function form(annotation: string): FormSummary[] {
	const code = `class UsersFacade {\n\tusers${annotation};\n}\n`;

	return visitCode<FormSummary>(code, "users.facade.ts", (context, collect) => ({
		PropertyDefinition(node) {
			const found = annotationForm(node.typeAnnotation?.typeAnnotation ?? null);
			if (found.kind !== "reference") {
				collect({ kind: found.kind });

				return;
			}

			collect({
				kind: found.kind,
				nullable: found.nullable,
				reference: context.sourceCode.getText(found.reference)
			});
		}
	}));
}

describe(annotationForm, () => {
	describe("when nothing is annotated", () => {
		it("is missing", () => {
			expect.assertions(1);

			expect(form("")).toStrictEqual([{ kind: "missing" }]);
		});
	});

	describe("when the annotation is a type reference", () => {
		it.each([
			["a name", "UsersService", "UsersService"],
			["a name with type arguments", "Repository<User>", "Repository<User>"],
			["a member of a namespace", "users.UsersService", "users.UsersService"],
			["a name in parentheses", "(UsersService)", "UsersService"]
		])("is a reference for %s", (_, type, reference) => {
			expect.assertions(1);

			expect(form(`!: ${type}`)).toStrictEqual([{ kind: "reference", nullable: false, reference }]);
		});
	});

	describe("when the annotation is a union of a type reference with null or undefined", () => {
		it.each([
			["null", "UsersService | null"],
			["undefined", "undefined | UsersService"],
			["both", "UsersService | null | undefined"],
			["null, the reference in parentheses", "(UsersService) | null"]
		])("is a nullable reference with %s", (_, type) => {
			expect.assertions(1);

			expect(form(`!: ${type}`)).toStrictEqual([
				{ kind: "reference", nullable: true, reference: "UsersService" }
			]);
		});

		it("carries the whole union", () => {
			expect.assertions(1);

			expect(carriedType("UsersService | null")).toStrictEqual(["UsersService | null"]);
		});
	});

	describe("when the annotation has another form", () => {
		it.each([
			["a union of two references", "UsersService | OrdersService"],
			["a union of two references with null", "UsersService | OrdersService | null"],
			["a union of a primitive with null", "string | null"],
			["an intersection", "UsersService & Disposable"],
			["a primitive", "number"],
			["a literal type", '"users"'],
			["a function type", "() => void"],
			["an object literal type", "{ id: string }"],
			["an array", "UsersService[]"],
			["a tuple", "[UsersService]"],
			["any", "any"],
			["unknown", "unknown"],
			["a type query", "typeof users"]
		])("is not a class for %s", (_, type) => {
			expect.assertions(1);

			expect(form(`!: ${type}`)).toStrictEqual([{ kind: "not-class" }]);
		});

		it("carries the type as written", () => {
			expect.assertions(1);

			expect(carriedType("UsersService[]")).toStrictEqual(["UsersService[]"]);
		});
	});
});

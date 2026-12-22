import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaredAnnotation } from "./declared-annotation";

/** The source text of the annotation of the right-hand side of each `probe = …;` of `code`, in source order. */
function annotations(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "users.service.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type !== "Identifier" || node.left.name !== "probe") {
				return;
			}

			const type = declaredAnnotation(context.sourceCode, node.right);
			if (type === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(type));
		}
	}));
}

/** The annotations read in a method of a class that declares `member`, for the expression `read`. */
function annotationsInMethod(member: string, read: string): (string | null)[] {
	return annotations("class UsersService {", member, "\tfind() {", `\t\tprobe = ${read};`, "\t}", "}");
}

describe(declaredAnnotation, () => {
	describe("when the expression is a name", () => {
		it("returns the annotation of the variable it refers to", () => {
			expect.assertions(1);

			expect(annotations("const users: Repository<User> = create();", "probe = users;")).toStrictEqual([
				"Repository<User>"
			]);
		});

		it("returns null for a variable without an annotation", () => {
			expect.assertions(1);

			expect(annotations("const users = create();", "probe = users;")).toStrictEqual([null]);
		});
	});

	describe("when the expression is a member of this", () => {
		it.each([
			["a property", "\tprivate readonly users: Repository<User>;", "this.users"],
			["a parameter property", "\tconstructor(private readonly users: Repository<User>) {}", "this.users"],
			["a private name", "\t#users: Repository<User>;", "this.#users"]
		])("returns the annotation of %s", (_, member, read) => {
			expect.assertions(1);

			expect(annotationsInMethod(member, read)).toStrictEqual(["Repository<User>"]);
		});

		it.each([
			["a field the class does not declare", "\tteams: Repository<Team>;", "this.users"],
			["a computed member", "\tusers: Repository<User>;", 'this["users"]']
		])("returns null for %s", (_, member, read) => {
			expect.assertions(1);

			expect(annotationsInMethod(member, read)).toStrictEqual([null]);
		});

		it("returns null where this is not an instance of the class", () => {
			expect.assertions(1);

			const found = annotations(
				"class UsersService {",
				"\tusers: Repository<User>;",
				"\tstatic find() {",
				"\t\tprobe = this.users;",
				"\t}",
				"}"
			);

			expect(found).toStrictEqual([null]);
		});
	});

	describe("when the expression is anything else", () => {
		it.each([
			["a member of another object", "probe = context.users;"],
			["a nested member of this", "probe = this.context.users;"],
			["a call", "probe = users();"]
		])("returns null for %s", (_, read) => {
			expect.assertions(1);

			const found = annotations(
				"class UsersService {",
				"\tusers: Repository<User>;",
				"\tfind() {",
				`\t\t${read}`,
				"\t}",
				"}"
			);

			expect(found).toStrictEqual([null]);
		});
	});
});

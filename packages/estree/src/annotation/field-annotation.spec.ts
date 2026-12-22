import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fieldAnnotation } from "./field-annotation";

/** The source text of the annotation of the field `name` of the class with the members `body`. */
function annotation(name: string, ...body: string[]): (string | null)[] {
	const code = lines("class UsersService {", ...body, "}");

	return visitCode<string | null>(code, "users.service.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const type = fieldAnnotation(node, name);
			if (type === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(type));
		}
	}));
}

describe(fieldAnnotation, () => {
	describe("when the class declares the field with an annotation", () => {
		it.each([
			["a property", "\tusers: Repository<User>;"],
			["a property with modifiers", "\tprivate readonly users!: Repository<User>;"],
			["a property with an initializer", "\tusers: Repository<User> = create();"],
			["a parameter property", "\tconstructor(private readonly users: Repository<User>) {}"],
			[
				"a parameter property after another parameter",
				"\tconstructor(clock: Clock, public users: Repository<User>) {}"
			],
			[
				"a parameter property with a default value",
				"\tconstructor(private users: Repository<User> = create()) {}"
			]
		])("returns the type of %s", (_, member) => {
			expect.assertions(1);

			expect(annotation("users", member)).toStrictEqual(["Repository<User>"]);
		});

		it("returns the type of a property declared after the constructor", () => {
			expect.assertions(1);

			const found = annotation("users", "\tconstructor(private clock: Clock) {}", "\tusers: Repository<User>;");

			expect(found).toStrictEqual(["Repository<User>"]);
		});

		it("returns the type of a private name", () => {
			expect.assertions(1);

			expect(annotation("#users", "\t#users: Repository<User>;")).toStrictEqual(["Repository<User>"]);
		});
	});

	describe("when the class has no such annotated field", () => {
		it.each([
			["a property without an annotation", "\tusers = create();"],
			["a parameter property without an annotation", "\tconstructor(private users = create()) {}"],
			["a plain constructor parameter", "\tconstructor(users: Repository<User>) {}"],
			["a parameter of a method", "\tfind(users: Repository<User>) {}"],
			["a static property", "\tstatic users: Repository<User>;"],
			["a property of another name", "\tteams: Repository<Team>;"],
			["a computed property", '\t["users"]: Repository<User>;'],
			["a method", "\tusers(): Repository<User> { return create(); }"]
		])("returns null for %s", (_, member) => {
			expect.assertions(1);

			expect(annotation("users", member)).toStrictEqual([null]);
		});
	});
});

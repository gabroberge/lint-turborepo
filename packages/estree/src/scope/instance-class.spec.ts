import { lines, unsetRootParent, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { instanceClass } from "./instance-class";

/** The name of the class each `this` of `code` is an instance of, in source order. */
function classNames(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (_, collect) => ({
		ThisExpression(node) {
			collect(instanceClass(node)?.id?.name ?? null);
		}
	}));
}

describe(instanceClass, () => {
	describe("when this is written in an instance member", () => {
		it.each([
			["a method", "\tfind() { return this.users; }"],
			["the constructor", "\tconstructor() { this.users = []; }"],
			["a getter", "\tget first() { return this.users[0]; }"],
			["a field initializer", "\tcount = this.users.length;"],
			["an arrow function of a method", "\tfind() { return () => this.users; }"],
			["an arrow function of a field", "\tfind = () => this.users;"]
		])("returns the class for %s", (_, member) => {
			expect.assertions(1);

			expect(classNames("class UsersService {", member, "}")).toStrictEqual(["UsersService"]);
		});

		it("returns the closest class", () => {
			expect.assertions(1);

			const names = classNames(
				"class UsersService {",
				"\tbuild() {",
				"\t\treturn class Session { open() { return this.id; } };",
				"\t}",
				"}"
			);

			expect(names).toStrictEqual(["Session"]);
		});
	});

	describe("when this is not the instance of a class", () => {
		it.each([
			["a static method", "\tstatic create() { return this.name; }"],
			["a static field", "\tstatic label = this.name;"],
			["a static block", "\tstatic { this.register(); }"],
			["a function nested in a method", "\tfind() { return function () { return this.users; }; }"],
			["a method of an object nested in a method", "\tfind() { return { all() { return this.users; } }; }"],
			["a computed key", "\t[this.key]() {}"]
		])("returns null for %s", (_, member) => {
			expect.assertions(1);

			expect(classNames("class UsersService {", member, "}")).toStrictEqual([null]);
		});

		it("returns null outside a class", () => {
			expect.assertions(1);

			expect(classNames("function find() { return this.users; }")).toStrictEqual([null]);
		});

		it("returns null at the top of a file whose root has an undefined parent", () => {
			expect.assertions(1);

			const found = visitCode<ReturnType<typeof instanceClass>>("this.users;", "index.ts", (_, collect) => ({
				ThisExpression(node) {
					collect(instanceClass(unsetRootParent(node)));
				}
			}));

			expect(found).toStrictEqual([null]);
		});
	});
});

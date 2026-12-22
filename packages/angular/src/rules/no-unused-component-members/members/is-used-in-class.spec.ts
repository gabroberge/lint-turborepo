import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { memberNamed } from "../testing/member-named";
import { isUsedInClass } from "./is-used-in-class";

/** Whether `total`, declared as `member`, is used by the other members of the class. */
function isUsed(member: string, ...others: string[]): boolean {
	const context = inlineContext("", member, ...others);

	return isUsedInClass(context.declaration, memberNamed(context, "total"));
}

describe(isUsedInClass, { timeout: 60_000 }, () => {
	it.each([
		["a read", "read(): number { return this.total; }"],
		["a write", "reset(): void { this.total = 0; }"],
		["an element access with a string key", "read(): number { return this['total']; }"],
		["a destructuring of this", "read(): number { const { total } = this; return total; }"],
		["the initializer of another field", "private readonly doubled = this.total * 2;"],
		["a local variable named like the member", "read(): number { const total = 1; return total; }"]
	])("tells a member that %s uses", (_name, other) => {
		expect.assertions(1);

		expect(isUsed("private total = 0;", other)).toBe(true);
	});

	it("does not tell a member only its own body uses", () => {
		expect.assertions(1);

		expect(isUsed("private total(count: number): number { return count > 0 ? this.total(count - 1) : 0; }")).toBe(
			false
		);
	});

	it("does not tell a member no other member names", () => {
		expect.assertions(1);

		expect(isUsed("private total = 0;", "read(): number { return 1; }")).toBe(false);
	});

	it("does not tell an accessor pair that only each other use", () => {
		expect.assertions(1);

		expect(
			isUsed(
				"private get total(): number { return this.total; }",
				"private set total(value: number) { this.total = value; }"
			)
		).toBe(false);
	});
});

import { describe, expect, it } from "vitest";

import { componentMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { componentSource } from "../testing/component-source";
import { fixtureContext } from "../testing/fixture-context";
import { isUsedOutsideClass } from "./is-used-outside-class";

/** Whether the member `name` of the component of the context is used outside its class. */
function isUsedOutside(context: TemplateContext, name: string): boolean {
	const member = componentMembers(context).find((candidate) => candidate.name === name);
	if (member === undefined) {
		throw new Error(`${context.component} has no member ${name}`);
	}

	return isUsedOutsideClass(context, member);
}

describe(isUsedOutsideClass, { timeout: 60_000 }, () => {
	it("tells a member that another file calls", () => {
		expect.assertions(1);

		expect(isUsedOutside(fixtureContext("cart.ts", "Cart"), "checkout")).toBe(true);
	});

	it("does not tell a member that only its class uses", () => {
		expect.assertions(1);

		expect(isUsedOutside(fixtureContext("cart.ts", "Cart"), "total")).toBe(false);
	});

	it("does not tell a member of another class with the same name", () => {
		expect.assertions(1);

		const code = componentSource("template: ``", "checkout(): void {}");

		expect(isUsedOutside(fixtureContext("component.ts", "Orders", code), "checkout")).toBe(false);
	});

	it.each([
		["a function of the same file", "export function read(orders: Orders): number { return orders.total; }"],
		["an element access", 'export function read(orders: Orders): number { return orders["total"]; }'],
		["another class", "export class Reader { read(orders: Orders): number { return orders.total; } }"]
	])("tells a member that %s uses", (_name, use) => {
		expect.assertions(1);

		const code = `${componentSource("template: ``", "total = 0;")}\n${use}`;

		expect(isUsedOutside(fixtureContext("component.ts", "Orders", code), "total")).toBe(true);
	});
});

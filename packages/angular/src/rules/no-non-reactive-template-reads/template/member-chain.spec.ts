import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { memberChain } from "./member-chain";
import { templateReads } from "./template-reads";

/** The names of the chain of the outermost read of `expression`, or `null` when it has none. */
function chain(expression: string): string[] | null {
	const [read] = templateReads(parseTemplate(`{{ ${expression} }}`, "component.ts").nodes);
	if (read === undefined) {
		throw new Error(`${expression} reads no property`);
	}

	return memberChain(read)?.map((member) => member.name) ?? null;
}

describe(memberChain, () => {
	it.each([
		["a member of the component", "count", ["count"]],
		["a member read with this", "this.count", ["count"]],
		["the members that lead to a property", "state.user.name", ["state", "user", "name"]],
		["a safe read", "state?.user?.name", ["state", "user", "name"]],
		["a read behind a non-null assertion", "state!.user", ["state", "user"]],
		["a read behind parentheses", "(state).user", ["state", "user"]]
	])("gives the reads of %s", (_name, expression, expected) => {
		expect.assertions(1);

		expect(chain(expression)).toStrictEqual(expected);
	});

	it.each([
		["a call", "user().name"],
		["a method call", "state.user().name"],
		["a keyed read", "items[0].name"],
		["a pipe", "(user$ | async).name"],
		["a literal", "'text'.length"],
		["a ternary", "(open ? first : second).name"]
	])("gives null for a read reached through %s", (_name, expression) => {
		expect.assertions(1);

		expect(chain(expression)).toBeNull();
	});
});

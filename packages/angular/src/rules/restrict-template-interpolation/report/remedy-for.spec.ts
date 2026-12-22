import type { PoorStringKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { remedyFor } from "./remedy-for";

describe(remedyFor, () => {
	it.each([
		["an object", ["object"], "read a property or format the value"],
		["a function", ["function"], "call it"],
		["a nullish value", ["nullish"], "give it a default with `??`"],
		["an object or a function", ["function", "object"], "read a property or format the value or call it"],
		[
			"each kind, in a fixed order",
			["nullish", "function", "object"],
			"read a property or format the value, call it, or give it a default with `??`"
		]
	] as const)("tells what to do for %s", (_name, kinds, expected) => {
		expect.assertions(1);

		expect(remedyFor(new Set<PoorStringKind>(kinds))).toBe(expected);
	});
});

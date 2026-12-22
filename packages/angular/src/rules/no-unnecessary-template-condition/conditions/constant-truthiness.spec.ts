import type { Truthiness, ValueKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { constantTruthiness } from "./constant-truthiness";

function truthiness(falsy: readonly ValueKind[], truthy: readonly ValueKind[], unknown = false): Truthiness {
	return { falsy: new Set(falsy), truthy: new Set(truthy), unknown };
}

describe(constantTruthiness, () => {
	it.each<[string, ValueKind[]]>([
		["an object", ["object"]],
		["a truthy literal", ["string"]],
		["an object or a truthy literal", ["object", "boolean"]]
	])("gives %s as always truthy", (_name, truthy) => {
		expect.assertions(1);

		expect(constantTruthiness(truthiness([], truthy))).toBe("alwaysTruthy");
	});

	it.each<[string, ValueKind[]]>([
		["a nullish value", ["nullish"]],
		["a falsy literal", ["boolean"]],
		["a nullish value or a falsy literal", ["nullish", "number"]]
	])("gives %s as always falsy", (_name, falsy) => {
		expect.assertions(1);

		expect(constantTruthiness(truthiness(falsy, []))).toBe("alwaysFalsy");
	});

	it.each<[string, Truthiness]>([
		["a value that may be both", truthiness(["boolean"], ["boolean"])],
		["a nullable object", truthiness(["nullish"], ["object"])],
		["never", truthiness([], [])],
		["a type that tells nothing of its values", truthiness([], ["object"], true)]
	])("does not judge %s", (_name, value) => {
		expect.assertions(1);

		expect(constantTruthiness(value)).toBeNull();
	});
});

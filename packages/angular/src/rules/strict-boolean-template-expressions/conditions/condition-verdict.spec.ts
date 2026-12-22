import type { Truthiness, ValueKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { conditionVerdict } from "./condition-verdict";

function truthiness(falsy: readonly ValueKind[], truthy: readonly ValueKind[]): Truthiness {
	return { falsy: new Set(falsy), truthy: new Set(truthy), unknown: false };
}

describe(conditionVerdict, () => {
	it.each<[string, ValueKind[], ValueKind[]]>([
		["a boolean", ["boolean"], ["boolean"]],
		["a string", ["string"], ["string"]],
		["a number", ["number"], ["number"]],
		["a nullable object", ["nullish"], ["object"]],
		["nullable strings that are not empty", ["nullish"], ["string"]],
		["an object or false", ["boolean"], ["object"]],
		["a primitive that is always truthy", [], ["boolean"]],
		["a primitive that is always falsy", ["boolean"], []],
		["never", [], []]
	])("accepts %s", (_name, falsy, truthy) => {
		expect.assertions(1);

		expect(conditionVerdict(truthiness(falsy, truthy))).toBeNull();
	});

	it.each<[string, ValueKind[], ValueKind[]]>([
		["a nullable boolean", ["nullish", "boolean"], ["boolean"]],
		["a nullable number", ["nullish", "number"], ["number"]],
		["a nullable string", ["nullish", "string"], ["string"]],
		["a string or a number", ["string", "number"], ["string", "number"]]
	])("gives %s as ambiguous", (_name, falsy, truthy) => {
		expect.assertions(1);

		expect(conditionVerdict(truthiness(falsy, truthy))).toBe("ambiguous");
	});

	it.each<[string, ValueKind[]]>([
		["an object", ["object"]],
		["an object or a truthy primitive", ["object", "string"]]
	])("gives %s as always truthy", (_name, truthy) => {
		expect.assertions(1);

		expect(conditionVerdict(truthiness([], truthy))).toBe("alwaysTruthy");
	});

	it.each<[string, ValueKind[]]>([
		["a nullish value", ["nullish"]],
		["a nullish value or a falsy primitive", ["nullish", "boolean"]]
	])("gives %s as always falsy", (_name, falsy) => {
		expect.assertions(1);

		expect(conditionVerdict(truthiness(falsy, []))).toBe("alwaysFalsy");
	});

	it("does not judge a type that tells nothing of its values", () => {
		expect.assertions(1);

		expect(
			conditionVerdict({ falsy: new Set(["nullish", "number"]), truthy: new Set(), unknown: true })
		).toBeNull();
	});
});

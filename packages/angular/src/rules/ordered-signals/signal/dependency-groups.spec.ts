import {
	callExpression,
	identifier,
	memberExpression,
	propertyDefinition,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { SortableField } from "../../../ordered-fields";
import { dependencyGroups } from "./dependency-groups";

function names(groups: SortableField[][]): string[][] {
	return groups.map((group) => group.map((field) => field.name));
}

/** A signal field whose initial value reads the named fields through `this`. */
function signalField(name: string, ...reads: string[]): SortableField {
	const values = reads.map((read) => callExpression(memberExpression(thisExpression(), identifier(read))));
	const initial = callExpression(identifier("combine"), values);

	return {
		name,
		node: propertyDefinition(identifier(name), { value: callExpression(identifier("signal"), [initial]) })
	};
}

describe(dependencyGroups, () => {
	it("sorts independent fields in one group", () => {
		expect.assertions(1);

		expect(
			names(dependencyGroups([signalField("zoom"), signalField("page"), signalField("filter")]))
		).toStrictEqual([["filter", "page", "zoom"]]);
	});

	it("keeps a read that agrees with the names in the same group", () => {
		expect.assertions(1);

		expect(names(dependencyGroups([signalField("base"), signalField("total", "base")]))).toStrictEqual([
			["base", "total"]
		]);
	});

	it("moves a field to the next group when its name sorts before a field it reads", () => {
		expect.assertions(1);

		expect(names(dependencyGroups([signalField("source"), signalField("amount", "source")]))).toStrictEqual([
			["source"],
			["amount"]
		]);
	});

	it("keeps a field written before one it reads on its side", () => {
		expect.assertions(1);

		expect(names(dependencyGroups([signalField("zed", "alpha"), signalField("alpha")]))).toStrictEqual([
			["zed"],
			["alpha"]
		]);
	});

	it("carries a conflict through transitive reads", () => {
		expect.assertions(1);

		expect(names(dependencyGroups([signalField("c"), signalField("b", "c"), signalField("a", "b")]))).toStrictEqual(
			[["c"], ["b"], ["a"]]
		);
	});

	it("carries an order through a compatible read", () => {
		expect.assertions(1);

		expect(names(dependencyGroups([signalField("b"), signalField("c", "b"), signalField("a", "c")]))).toStrictEqual(
			[["b", "c"], ["a"]]
		);
	});

	it("puts independent conflicts in the same additional group", () => {
		expect.assertions(1);

		expect(
			names(dependencyGroups([signalField("s"), signalField("t"), signalField("a", "s"), signalField("b", "t")]))
		).toStrictEqual([
			["s", "t"],
			["a", "b"]
		]);
	});

	it("keeps an independent field in the first group", () => {
		expect.assertions(1);

		expect(
			names(dependencyGroups([signalField("source"), signalField("amount", "source"), signalField("zoom")]))
		).toStrictEqual([["source", "zoom"], ["amount"]]);
	});
});

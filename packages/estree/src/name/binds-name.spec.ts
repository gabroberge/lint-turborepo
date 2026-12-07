import {
	arrayPattern,
	assignmentPattern,
	bindingProperty,
	identifier,
	numericLiteral,
	objectPattern,
	restElement
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { bindsName } from "./binds-name";

const target = identifier("target");

describe(bindsName, () => {
	it.each<[string, ESTree.Node]>([
		["an identifier", target],
		["a binding with a default", assignmentPattern(target, numericLiteral(1))],
		["a rest binding", restElement(target)],
		["an object pattern property", objectPattern([bindingProperty(identifier("key"), target)])],
		["an object pattern rest", objectPattern([restElement(target)])],
		["an array pattern element after a hole", arrayPattern([null, target])],
		[
			"a nested pattern",
			arrayPattern([
				objectPattern([bindingProperty(identifier("key"), assignmentPattern(target, numericLiteral(1)))])
			])
		]
	])("should find the name in %s", (_kind, node) => {
		expect.assertions(1);

		expect(bindsName(node, "target")).toBe(true);
	});

	it.each<[string, ESTree.Node]>([
		["another identifier", identifier("other")],
		["the key of an object pattern property", objectPattern([bindingProperty(target, identifier("other"))])],
		["the default value of a binding", assignmentPattern(identifier("other"), target)],
		["an array pattern of holes", arrayPattern([null])],
		["a node that does not bind", numericLiteral(1)]
	])("should not find the name in %s", (_kind, node) => {
		expect.assertions(1);

		expect(bindsName(node, "target")).toBe(false);
	});
});

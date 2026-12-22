import { ASTWithSource, Binary, Interpolation, parseTemplate, TmplAstBoundText } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { sameRead } from "./same-read";

/** Whether the operands of `left === right`, interpolated in a template, are the same read. */
function same(left: string, right: string): boolean {
	const [text] = parseTemplate(`{{ ${left} === ${right} }}`, "component.ts").nodes;
	if (!(text instanceof TmplAstBoundText) || !(text.value instanceof ASTWithSource)) {
		throw new TypeError(`${left} === ${right} is no interpolation`);
	}

	const interpolation: unknown = text.value.ast;
	if (!(interpolation instanceof Interpolation)) {
		throw new TypeError(`${left} === ${right} is no interpolation`);
	}

	const [comparison] = interpolation.expressions;
	if (!(comparison instanceof Binary)) {
		throw new TypeError(`${left} === ${right} is no comparison`);
	}

	return sameRead(comparison.left, comparison.right);
}

describe(sameRead, () => {
	it.each([
		["a property", "count", "count"],
		["a chain of properties", "user.address.city", "user.address.city"],
		["safe reads", "user?.name", "user?.name"],
		["a keyed read with a literal key", "items[0]", "items[0]"],
		["a keyed read with a read key", "items[index]", "items[index]"],
		["a read and a parenthesized read", "count", "(count)"],
		["a literal", "'edit'", "'edit'"]
	])("tells %s read twice", (_name, left, right) => {
		expect.assertions(1);

		expect(same(left, right)).toBe(true);
	});

	it.each([
		["two properties", "count", "total"],
		["properties of two receivers", "user.name", "owner.name"],
		["two keys", "items[0]", "items[1]"],
		["a property and a keyed read", "items.length", "items['length']"],
		["a call", "count()", "count()"],
		["a pipe", "(count | async)", "(count | async)"],
		["two literals", "1", "2"],
		["a safe read and a read", "user?.name", "user.name"]
	])("does not tell %s", (_name, left, right) => {
		expect.assertions(1);

		expect(same(left, right)).toBe(false);
	});
});

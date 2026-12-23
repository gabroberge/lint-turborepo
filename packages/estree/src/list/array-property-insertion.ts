import type { ESTree, SourceCode, Token } from "@oxlint/plugins";

import type { TextInsertion } from "../import/named-import-insertion";
import { staticProperties } from "../name/static-properties";
import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";

const LINE_BREAK_AND_INDENT = /^\s*\n\s*$/u;

/**
 * What to insert so that the array the property `key` of an object literal
 * holds ends with `element`, a source text:
 * - after the last element of the array literal the property is set to,
 *   before its trailing comma;
 * - else, when the object does not set `key`, a property `key: [element]`
 *   after its last property.
 *
 * An element or a property written on its own line is followed on a line of
 * its own, with the same indentation. `key` is written as it is given.
 *
 * `null` when the edit cannot be read from the object: `key` is set to
 * something else than an array literal, a spread, a computed key, a method
 * or an accessor may set it, or the object has no property to follow.
 */
export function arrayPropertyInsertion(
	sourceCode: SourceCode,
	object: ESTree.ObjectExpression,
	key: string,
	element: string
): TextInsertion | null {
	const properties = staticProperties(object);
	const lastProperty = object.properties.at(-1);
	if (lastProperty === undefined || properties.length !== object.properties.length) {
		return null;
	}

	const property = properties.find((candidate) => candidate.key === key);
	if (property === undefined) {
		return afterLast(sourceCode, object, lastProperty, `${key}: [${element}]`);
	}

	const { value } = property;
	if (value.type !== "ArrayExpression") {
		return null;
	}

	return afterLast(sourceCode, value, value.elements.at(-1) ?? null, element);
}

/** `text` as the item that follows `lastItem` in the brackets or braces of `list`, alone in them when nothing is written there. */
function afterLast(
	sourceCode: SourceCode,
	list: ESTree.ArrayExpression | ESTree.ObjectExpression,
	lastItem: ESTree.Node | null,
	text: string
): TextInsertion | null {
	const closing = sourceCode.getLastToken(list);
	const last = lastWritten(sourceCode, closing);
	if (last === null) {
		return null;
	}

	if (startOf(last) === startOf(list)) {
		return { position: endOf(last), text };
	}

	return { position: endOf(last), text: `${separator(sourceCode, lastItem)}${text}` };
}

/** The token before the closing one, a trailing comma left aside. */
function lastWritten(sourceCode: SourceCode, closing: Token | null): Token | null {
	if (closing === null) {
		return null;
	}

	const last = sourceCode.getTokenBefore(closing);
	if (last?.value !== ",") {
		return last;
	}

	return sourceCode.getTokenBefore(last);
}

function separator(sourceCode: SourceCode, lastItem: ESTree.Node | null): string {
	if (lastItem === null) {
		return ", ";
	}

	const before = sourceCode.getTokenBefore(lastItem);
	if (before === null) {
		return ", ";
	}

	const gap = sourceCode.text.slice(endOf(before), startOf(lastItem));
	if (!LINE_BREAK_AND_INDENT.test(gap)) {
		return ", ";
	}

	return `,${gap.slice(gap.lastIndexOf("\n"))}`;
}

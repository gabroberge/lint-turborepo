import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { ArrayLiteralExpression, Expression } from "typescript";

import type { MetadataList } from "../model/metadata-list";
import { boundValue } from "./bound-value";
import type { ProgramReader } from "./program-reader";

/**
 * The list a property value holds in a TypeScript program, each element
 * read by `read`: the counterpart of `readList`, which also follows a name
 * to the array literal a `const` of any file is initialized with, for the
 * value itself and for a spread. A property that is not set is a resolved
 * empty list. Anything else that is not an array literal is unresolved; a
 * hole or a spread that cannot be followed leaves the list unresolved with
 * its other elements.
 */
export function elementList<T>(
	reader: ProgramReader,
	value: Expression | undefined,
	read: (element: Expression) => T
): MetadataList<T> {
	if (value === undefined) {
		return { entries: [], resolved: true };
	}

	return arrayList(reader, value, read, new Set());
}

function arrayList<T>(
	reader: ProgramReader,
	value: Expression,
	read: (element: Expression) => T,
	followed: ReadonlySet<ArrayLiteralExpression>
): MetadataList<T> {
	const { ts } = reader;
	const array = arrayLiteral(reader, value);
	if (array === null || followed.has(array)) {
		return { entries: [], resolved: false };
	}

	const within = new Set([...followed, array]);
	const lists = array.elements.map((element): MetadataList<T> => {
		if (ts.isOmittedExpression(element)) {
			return { entries: [], resolved: false };
		}

		if (ts.isSpreadElement(element)) {
			return arrayList(reader, element.expression, read, within);
		}

		return { entries: [read(element)], resolved: true };
	});

	return {
		entries: lists.flatMap((list) => list.entries),
		resolved: lists.every((list) => list.resolved)
	};
}

function arrayLiteral(reader: ProgramReader, value: Expression): ArrayLiteralExpression | null {
	const { ts } = reader;
	const node = unwrapExpression(ts, value);
	if (ts.isArrayLiteralExpression(node)) {
		return node;
	}

	const bound = boundValue(reader, node);
	if (bound.kind !== "constant") {
		return null;
	}

	const initializer = unwrapExpression(ts, bound.initializer);
	if (!ts.isArrayLiteralExpression(initializer)) {
		return null;
	}

	return initializer;
}

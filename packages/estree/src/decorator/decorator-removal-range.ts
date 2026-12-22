import type { ESTree } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";

/**
 * A decorator with the whitespace after it, line breaks included. Removing
 * the range leaves what the decorator applied to where the decorator started,
 * and a comment after the decorator in front of it.
 */
export function decoratorRemovalRange(text: string, decorator: ESTree.Decorator): [number, number] {
	const whitespace = /\s*/uy;
	whitespace.lastIndex = endOf(decorator);
	whitespace.exec(text);

	return [startOf(decorator), whitespace.lastIndex];
}

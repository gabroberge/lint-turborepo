import type ts from "typescript";

import { globalInterface } from "./global-interface";
import { memberType } from "./member-type";

/**
 * The DOM type of a native element by tag name, from the program's global
 * `HTMLElementTagNameMap`. A tag it does not list, or a program without the
 * DOM library, gives `null`.
 */
export function elementTypes(checker: ts.TypeChecker): (tagName: string) => ts.Type | null {
	let tagNameMap: ts.Type | null | undefined;

	return (tagName) => {
		tagNameMap ??= globalInterface(checker, "HTMLElementTagNameMap");
		if (tagNameMap === null) {
			return null;
		}

		return memberType(checker, tagNameMap, tagName);
	};
}

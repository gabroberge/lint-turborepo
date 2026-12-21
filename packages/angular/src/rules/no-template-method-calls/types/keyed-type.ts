import type { KeyedRead, SafeKeyedRead } from "@angular/compiler";
import type ts from "typescript";

import { literalKey } from "./literal-key";
import { memberType } from "./member-type";
import { receiverType } from "./receiver-type";
import type { TemplateScope } from "./template-scope";

/**
 * The type of a keyed read: the property a literal key names, such as a
 * tuple element, otherwise the number or string index type of the value.
 */
export function keyedType(ast: KeyedRead | SafeKeyedRead, scope: TemplateScope): ts.Type | null {
	const owner = receiverType(ast.receiver, scope);
	if (owner === null) {
		return null;
	}

	const key = literalKey(ast.key);
	if (key !== null) {
		const property = memberType(scope.checker, owner, key);
		if (property !== null) {
			return property;
		}
	}

	return owner.getNumberIndexType() ?? owner.getStringIndexType() ?? null;
}

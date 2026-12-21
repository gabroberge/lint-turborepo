import type { AST } from "@angular/compiler";
import type ts from "typescript";

import { receiverType } from "./receiver-type";
import type { TemplateScope } from "./template-scope";

/** The type of the items of an array-like collection, or `null` for any other collection. */
export function itemType(collection: AST, scope: TemplateScope): ts.Type | null {
	const type = receiverType(collection, scope);
	if (type === null) {
		return null;
	}

	return type.getNumberIndexType() ?? null;
}

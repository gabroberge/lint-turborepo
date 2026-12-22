import type { PropertyRead, SafePropertyRead } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";
import type { DeprecatedUse } from "./deprecated-use";
import { symbolDeprecation } from "./symbol-deprecation";

/**
 * The use of a deprecated member by a property read, located by the name it
 * reads: a member of the component, or of any value the template reaches. A
 * name the template declares is no member.
 */
export function deprecatedReads(context: TemplateContext, read: PropertyRead | SafePropertyRead): DeprecatedUse[] {
	const symbol = context.symbolOf(read);
	if (symbol?.kind !== compilerCli().SymbolKind.Expression) {
		return [];
	}

	const deprecation = symbolDeprecation(context, symbol);
	if (deprecation === null) {
		return [];
	}

	return [{ api: `\`${read.name}\``, reason: deprecation.reason, span: read.nameSpan }];
}

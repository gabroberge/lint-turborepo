import type { Deprecation } from "@gabroberge/typescript-ast";
import { deprecationOf } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";

/**
 * The deprecation of what a symbol of the template stands for, or `null`
 * when it is not deprecated or stands for nothing TypeScript declares.
 */
export function symbolDeprecation(
	context: TemplateContext,
	symbol: Parameters<TemplateContext["tsSymbolOf"]>[0]
): Deprecation | null {
	const declared = context.tsSymbolOf(symbol);
	if (declared === null) {
		return null;
	}

	return deprecationOf(typescript(), declared);
}

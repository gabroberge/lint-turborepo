import { expressionArgument } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { GlobalEnhancerToken } from "../../../module-metadata";
import { globalEnhancerToken, tokenIdentityOf } from "../../../module-metadata";

/**
 * The global enhancer token an argument is written as, bound to its import
 * from `@nestjs/core`. `null` for any other token, a spread and a missing
 * argument.
 *
 * Resolves names in scope: call it while visiting.
 */
export function enhancerToken(
	sourceCode: SourceCode,
	argument: ESTree.Argument | undefined
): GlobalEnhancerToken | null {
	const expression = expressionArgument(argument);
	if (expression === null) {
		return null;
	}

	return globalEnhancerToken(tokenIdentityOf(sourceCode, expression));
}

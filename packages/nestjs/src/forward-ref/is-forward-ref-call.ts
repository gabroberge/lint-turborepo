import { importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../nest-decorator";

/**
 * Whether `call` calls `forwardRef` bound to its value import from
 * `@nestjs/common`: the name, an alias of it, or `nest.forwardRef` on a
 * namespace import. The arguments are not read. False for a name a closer
 * declaration shadows.
 *
 * Resolves names in scope: call it while visiting.
 */
export function isForwardRefCall(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const callee = importedValue(sourceCode, unwrapExpression(call.callee));

	return callee?.source === NEST_COMMON && callee.name === "forwardRef";
}

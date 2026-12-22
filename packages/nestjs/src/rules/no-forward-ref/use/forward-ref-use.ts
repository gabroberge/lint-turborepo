import { arrayPropertyKey, callOfArgument } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";

export type ForwardRefUse = "import" | "injection" | "other";

/**
 * What the place of a `forwardRef()` call shows it is used for.
 * - `import`: an element of the array of an `imports` property.
 * - `injection`: the argument of `@Inject()` of `@nestjs/common`, or an
 *   element of the array of an `inject` property.
 * - `other`: anywhere else, such as `exports` or a variable.
 *
 * Resolves names in scope: call it while visiting.
 */
export function forwardRefUse(sourceCode: SourceCode, call: ESTree.CallExpression): ForwardRefUse {
	const key = arrayPropertyKey(call);
	if (key === "imports") {
		return "import";
	}

	if (key === "inject" || isInjectArgument(sourceCode, call)) {
		return "injection";
	}

	return "other";
}

function isInjectArgument(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const decorator = callOfArgument(call)?.parent;
	if (decorator?.type !== "Decorator") {
		return false;
	}

	const resolved = nestDecorator(sourceCode, decorator);

	return resolved?.package === NEST_COMMON && resolved.name === "Inject";
}

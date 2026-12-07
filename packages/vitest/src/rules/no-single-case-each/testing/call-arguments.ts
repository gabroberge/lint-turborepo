import type { ESTree } from "@oxlint/plugins";

/** The argument list of a call: empty, or the one argument. */
export function callArguments(argument?: ESTree.Expression): ESTree.Expression[] {
	if (argument === undefined) {
		return [];
	}

	return [argument];
}

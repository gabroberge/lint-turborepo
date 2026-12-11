import type { ESTree } from "@oxlint/plugins";

import { enclosingDescribeCallbacks } from "../../../test-call";
import { staticTitle } from "../title/static-title";
import { staticTitleValue } from "../title/static-title-value";

/** The static title of the innermost `describe` around `node`, if any. */
export function enclosingTitle(node: ESTree.Node): string | null {
	const [enclosing] = enclosingDescribeCallbacks(node);
	if (enclosing === undefined) {
		return null;
	}

	return staticTitleValue(staticTitle(enclosing.call.arguments[0]));
}

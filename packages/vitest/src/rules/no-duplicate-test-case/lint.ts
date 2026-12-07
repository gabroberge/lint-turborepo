import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { staticTableRows } from "../../test-call";
import { isGlobalUndefined } from "./scope/is-global-undefined";
import { duplicateEntries } from "./table/duplicate-entries";
import { isTableCall } from "./table/is-table-call";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			if (!isTableCall(node)) {
				return;
			}

			const rows = staticTableRows(node.arguments[0]);
			if (rows === null) {
				return;
			}

			const undefinedIsGlobal = isGlobalUndefined(context.sourceCode.getScope(node));

			for (const duplicate of duplicateEntries(rows, undefinedIsGlobal)) {
				context.report({ messageId: "duplicateCase", node: duplicate });
			}
		}
	};
}

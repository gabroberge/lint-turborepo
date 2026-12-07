import { traverse } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

/** Function types are checked by their own visitor, so the walk stops at them. */
const functionTypes = new Set(["TSConstructorType", "TSFunctionType"]);

/** Reports each object type literal written in `type`, outermost only. */
export function reportTypeLiterals(context: Context, type: ESTree.TSType, messageId: string): void {
	traverse(type, (node) => {
		if (functionTypes.has(node.type)) {
			return "skip";
		}

		if (node.type !== "TSTypeLiteral") {
			return undefined;
		}

		context.report({ messageId, node });

		return "skip";
	});
}

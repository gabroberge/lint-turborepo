import { traverse } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

/** Function types are checked by their own visitor, so the walk stops at them. */
const functionTypes = new Set(["TSConstructorType", "TSFunctionType"]);

/**
 * Reports each object type literal written in `type`, outermost only. The empty
 * object type `{}` is left to `@typescript-eslint/no-empty-object-type`: naming
 * it would not fix it.
 */
export function reportTypeLiterals(context: Context, type: ESTree.TSType, messageId: string): void {
	traverse(type, (node) => {
		if (functionTypes.has(node.type)) {
			return "skip";
		}

		if (node.type !== "TSTypeLiteral") {
			return undefined;
		}

		if (node.members.length === 0) {
			return "skip";
		}

		context.report({ messageId, node });

		return "skip";
	});
}

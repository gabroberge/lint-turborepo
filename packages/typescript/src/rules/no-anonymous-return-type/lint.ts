import { traverse } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

/** Function types have their own visitor: their return type is checked there. */
const functionTypes = new Set(["TSConstructorType", "TSFunctionType"]);

/** Reports each object type literal written in a return type, outermost only. */
export function lint(context: Context, returnType: ESTree.TSTypeAnnotation | null | undefined): void {
	if (returnType === null || returnType === undefined) {
		return;
	}

	traverse(returnType.typeAnnotation, (node) => {
		if (functionTypes.has(node.type)) {
			return "skip";
		}

		if (node.type !== "TSTypeLiteral") {
			return undefined;
		}

		context.report({ messageId: "anonymousReturnType", node });

		return "skip";
	});
}

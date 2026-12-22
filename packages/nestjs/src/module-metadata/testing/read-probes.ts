import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/** What `read` gives for the right-hand side of each `probe = …;` assignment of `code`, in source order. */
export function readProbes<T>(
	code: readonly string[],
	read: (sourceCode: SourceCode, expression: ESTree.Expression) => T
): T[] {
	return visitCode<T>(lines(...code), "users.module.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type === "Identifier" && node.left.name === "probe") {
				collect(read(context.sourceCode, node.right));
			}
		}
	}));
}

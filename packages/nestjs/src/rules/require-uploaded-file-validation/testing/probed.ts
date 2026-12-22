import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/** What `read` gives for the argument of each `probe(…);` statement of `code`, in source order. */
export function probed<T>(
	code: readonly string[],
	read: (sourceCode: SourceCode, argument: ESTree.Argument) => T
): T[] {
	return visitCode<T>(lines(...code), "files.controller.ts", (context, collect) => ({
		ExpressionStatement(node) {
			if (node.expression.type !== "CallExpression") {
				return;
			}

			const [argument] = node.expression.arguments;
			if (argument !== undefined) {
				collect(read(context.sourceCode, argument));
			}
		}
	}));
}

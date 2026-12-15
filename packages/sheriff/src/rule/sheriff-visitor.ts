import type { ModuleSourceNode } from "@gabroberge/oxlint-estree";
import { moduleSource } from "@gabroberge/oxlint-estree";
import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { errorMessage } from "../error";
import type { CheckImport } from "./check-import";

/**
 * The visitor of a Sheriff rule, which checks the string literal source of every import and re-export.
 *
 * As in Sheriff, an error is reported once, on the import that raised it, and the rule then stops for the file.
 */
export function sheriffVisitor(context: Context, ruleName: string, checkImport: CheckImport): VisitorWithHooks {
	let hasError = false;

	const check = (node: ModuleSourceNode): void => {
		const importCommand = moduleSource(node);

		if (hasError || importCommand === null) {
			return;
		}

		try {
			const message = checkImport(importCommand);

			if (message !== undefined) {
				context.report({ data: { message }, messageId: "violation", node });
			}
		} catch (error) {
			hasError = true;
			context.report({ data: { message: errorMessage(ruleName, error) }, messageId: "violation", node });
		}
	};

	return {
		ExportAllDeclaration: check,
		ExportNamedDeclaration: check,
		ImportDeclaration: check,
		ImportExpression: check
	};
}

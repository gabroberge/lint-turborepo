import { compareEnglish } from "@gabroberge/oxlint-estree";
import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { parseSpan, reportComponentFindings } from "../../../workspace";
import { missingImports } from "../match/missing-imports";
import { importAdvice } from "./import-advice";
import { nameList } from "./name-list";

/**
 * Report each static attribute that directives the component does not
 * import match, on its name. One that only some of the components sharing
 * a template miss names them.
 */
export function reportMissingImports(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, missingImports, ({ attribute, directives }) => {
		const sorted = directives.toSorted((first, second) => compareEnglish(first.name, second.name));
		const names = [...new Set(sorted.map((directive) => directive.name))];

		return {
			data: { attribute: attribute.name, directives: nameList(names), imports: importAdvice(sorted) },
			messageId: messageIdOf(names.length),
			span: parseSpan(attribute.keySpan ?? attribute.sourceSpan)
		};
	});
}

function messageIdOf(directives: number): string {
	if (directives === 1) {
		return "missingImport";
	}

	return "missingImports";
}

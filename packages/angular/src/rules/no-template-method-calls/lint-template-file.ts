import type { Call, SafeCall } from "@angular/compiler";
import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { methodCalls } from "./report/method-calls";
import { reportTemplateFileCall } from "./report/report-template-file-call";
import { parseComponentFile } from "./template-file/parse-component-file";
import { siblingComponentFiles } from "./template-file/sibling-component-files";
import { templateOwners } from "./template-file/template-owners";
import { templateCalls } from "./template/template-calls";
import { componentScope } from "./types/component-scope";

/**
 * Lint a template file against each component next to it that names it in
 * `templateUrl`. A call reported for one component is not reported again for
 * another component sharing the template.
 */
export function lintTemplateFile(context: Context): VisitorWithHooks {
	return {
		Program() {
			const templateFile = context.physicalFilename;
			const calls = templateCalls(context.sourceCode.text, templateFile);
			const reported = new Map<number, Call | SafeCall>();

			for (const componentFile of siblingComponentFiles(templateFile)) {
				const { program, services } = parseComponentFile(context, componentFile);

				for (const owner of templateOwners(program, componentFile, templateFile)) {
					for (const call of methodCalls(calls, componentScope(services, owner))) {
						reported.set(call.sourceSpan.start, call);
					}
				}
			}

			for (const call of reported.values()) {
				reportTemplateFileCall(context, call);
			}
		}
	};
}

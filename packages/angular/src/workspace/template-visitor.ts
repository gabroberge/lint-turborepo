import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import type { TemplateContext } from "./compiler/template-context";
import { isComponentDecorator } from "./is-component-decorator";
import { sharedWorkspace } from "./shared-workspace";

/**
 * A visitor that hands `check` the template contexts of the linted file: of
 * a template file, or of a TypeScript file that declares a component. Any
 * other TypeScript file is left alone, so it loads no project. So is a file
 * a processor extracted from another, such as an inline template: its
 * component file is linted in full.
 */
export function templateVisitor(
	context: Context,
	check: (contexts: readonly TemplateContext[]) => void
): VisitorWithHooks {
	if (context.filename !== context.physicalFilename) {
		return {};
	}

	const checkFile = (): void => {
		check(sharedWorkspace().templateContexts(context.physicalFilename, context.sourceCode.text));
	};

	if (context.physicalFilename.endsWith(".html")) {
		return { Program: checkFile };
	}

	let declaresComponent = false;

	return {
		Decorator(node) {
			if (isComponentDecorator(node)) {
				declaresComponent = true;
			}
		},
		"Program:exit"() {
			if (declaresComponent) {
				checkFile();
			}
		}
	};
}

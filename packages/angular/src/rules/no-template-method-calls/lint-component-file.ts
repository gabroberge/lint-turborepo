import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { componentMetadata } from "./component/component-metadata";
import { componentTemplate } from "./component/component-template";
import { hostBindings } from "./component/host-bindings";
import { isSiblingTemplate } from "./component/is-sibling-template";
import { templateUrl } from "./component/template-url";
import { reportMethodCalls } from "./report/report-method-calls";
import { hostBindingCalls } from "./template/host-binding-calls";
import { templateCalls } from "./template/template-calls";
import { componentScope } from "./types/component-scope";
import { typeServices } from "./types/type-services";

/**
 * Lint a TypeScript file: the inline templates and host bindings of its
 * components. A template file next to its component is linted on its own,
 * so only one in another directory is checked from here.
 */
export function lintComponentFile(context: Context): VisitorWithHooks {
	const services = typeServices(context.sourceCode.parserServices);

	return {
		Decorator(node) {
			const component = node.parent;
			if (component.type !== "ClassDeclaration" && component.type !== "ClassExpression") {
				return;
			}

			const metadata = componentMetadata(node);
			if (metadata === null) {
				return;
			}

			const scope = componentScope(services, component);

			const template = componentTemplate(metadata, context.sourceCode.text, context.filename);
			if (template !== null && !isSiblingTemplate(template, context.filename)) {
				const calls = templateCalls(template.text, templateUrl(template, context.filename));
				reportMethodCalls(context, template, calls, scope);
			}

			for (const binding of hostBindings(metadata, context.sourceCode.text)) {
				reportMethodCalls(context, binding, hostBindingCalls(binding.text, context.filename), scope);
			}
		}
	};
}

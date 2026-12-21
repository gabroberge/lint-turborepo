import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { componentMetadata } from "./component/component-metadata";
import { componentTemplate } from "./component/component-template";
import { hostBindings } from "./component/host-bindings";
import { templateUrl } from "./component/template-url";
import { reportMethodCalls } from "./report/report-method-calls";
import { hostBindingCalls } from "./template/host-binding-calls";
import { templateCalls } from "./template/template-calls";
import { elementTypes } from "./types/element-types";
import { typeServices } from "./types/type-services";

export function lint(context: Context): VisitorWithHooks {
	const services = typeServices(context);
	const elementType = elementTypes(services.checker);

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

			const types = {
				checker: services.checker,
				componentType: services.checker.getTypeAtLocation(services.tsNode(component)),
				elementType
			};

			const template = componentTemplate(metadata, context.sourceCode.text, context.filename);
			if (template !== null) {
				const calls = templateCalls(template.text, templateUrl(template, context.filename));
				reportMethodCalls(context, template, calls, types);
			}

			for (const binding of hostBindings(metadata, context.sourceCode.text)) {
				reportMethodCalls(context, binding, hostBindingCalls(binding.text, context.filename), types);
			}
		}
	};
}

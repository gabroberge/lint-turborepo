import type { Context, ESTree } from "@oxlint/plugins";

import type { ClassInstantiation } from "../../module-index";
import { lintedClass } from "../../module-index";
import { uninjectedParameters } from "./candidate/uninjected-parameters";
import { addDecorator } from "./fix/add-decorator";
import { namedInstantiation } from "./instantiation/named-instantiation";
import { instantiationText } from "./message/instantiation-text";
import { parameterText } from "./message/parameter-text";

export function checkClass(context: Context, node: ESTree.Class): void {
	const [parameter] = uninjectedParameters(node);

	// The index of the project is asked for only once the file shows a class without the metadata.
	if (parameter === undefined || node.id === null) {
		return;
	}

	const instantiation = namedInstantiation(lintedClass(context, node)?.instantiations ?? []);
	if (instantiation === null) {
		return;
	}

	const decorator = missingDecorator(instantiation);

	context.report({
		data: {
			decorator,
			instantiation: instantiationText(instantiation),
			name: node.id.name,
			parameter: parameterText(parameter)
		},
		messageId: "undecorated",
		node: node.id,
		suggest: [
			{
				data: { decorator },
				fix: (fixer) => addDecorator(fixer, context.sourceCode, node, decorator),
				messageId: "addDecorator"
			}
		]
	});
}

function missingDecorator(instantiation: ClassInstantiation): string {
	if (instantiation.kind === "module" && instantiation.role === "controllers") {
		return "Controller";
	}

	return "Injectable";
}

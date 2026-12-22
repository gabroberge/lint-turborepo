import type { Context, ESTree } from "@oxlint/plugins";

import { singleValueDecorators } from "./decorator/single-value-decorators";
import { repeatedDecorators } from "./duplicate/repeated-decorators";
import { repetitionMessage } from "./duplicate/repetition-message";
import { decoratedTargets } from "./target/decorated-targets";

interface Options {
	additionalDecorators?: string[];
}

export function checkClass(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const additional = additionalDecorators(context);

	for (const target of decoratedTargets(node)) {
		const decorators = singleValueDecorators(sourceCode, target.decorators, additional);

		for (const repetition of repeatedDecorators(decorators)) {
			context.report({
				data: {
					decorator: repetition.repeated.text,
					first: repetition.first.text,
					target: target.label
				},
				messageId: repetitionMessage(repetition),
				node: repetition.repeated.node
			});
		}
	}
}

function additionalDecorators(context: Context): string[] {
	const options = context.options[0] as Options | undefined;

	return options?.additionalDecorators ?? [];
}

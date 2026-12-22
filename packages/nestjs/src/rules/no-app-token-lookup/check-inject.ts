import type { Context, ESTree } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../nest-decorator";
import { reportToken } from "./report-token";
import { enhancerToken } from "./token/enhancer-token";

export function checkInject(context: Context, node: ESTree.Decorator): void {
	const decorator = nestDecorator(context.sourceCode, node);
	if (decorator?.package !== NEST_COMMON || decorator.name !== "Inject") {
		return;
	}

	const [argument] = decorator.arguments;
	const token = enhancerToken(context.sourceCode, argument);
	if (argument === undefined || token === null) {
		return;
	}

	reportToken(context, "injection", argument, token);
}

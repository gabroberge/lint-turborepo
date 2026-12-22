import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../nest-decorator";
import type { NestDecorator } from "../../nest-decorator";
import { NEST_COMMON } from "./nest-common";

/** The first of `decorators` that is the `@nestjs/common` export `name`, or `null`. */
export function commonDecorator(
	sourceCode: SourceCode,
	decorators: readonly ESTree.Decorator[],
	name: string
): NestDecorator | null {
	for (const decorator of decorators) {
		const resolved = nestDecorator(sourceCode, decorator);
		if (resolved?.package === NEST_COMMON && resolved.name === name) {
			return resolved;
		}
	}

	return null;
}

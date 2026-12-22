import { decoratorName } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { commonDecorator } from "../../../nest-decorator";

/**
 * Whether one of `decorators` declares the status of a handler: `@HttpCode()`
 * of `@nestjs/common`, whatever its argument, or a decorator written with a
 * name `statusDecorators` lists.
 *
 * Resolves names in scope: call it while visiting.
 */
export function declaresStatus(
	sourceCode: SourceCode,
	decorators: readonly ESTree.Decorator[],
	statusDecorators: ReadonlySet<string>
): boolean {
	if (commonDecorator(sourceCode, decorators, "HttpCode") !== null) {
		return true;
	}

	return decorators.some((decorator) => {
		const name = decoratorName(decorator);

		return name !== null && statusDecorators.has(name);
	});
}

import { decoratorName } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";

/**
 * Whether one of `decorators` declares how the routes under it are guarded:
 * `@UseGuards()` of `@nestjs/common` with at least one argument, or a
 * decorator written with a name `accepted` lists.
 *
 * Resolves names in scope: call it while visiting.
 */
export function declaresGuard(
	sourceCode: SourceCode,
	decorators: readonly ESTree.Decorator[],
	accepted: ReadonlySet<string>
): boolean {
	return decorators.some((decorator) => usesGuards(sourceCode, decorator) || isAccepted(decorator, accepted));
}

function isAccepted(decorator: ESTree.Decorator, accepted: ReadonlySet<string>): boolean {
	const name = decoratorName(decorator);

	return name !== null && accepted.has(name);
}

function usesGuards(sourceCode: SourceCode, decorator: ESTree.Decorator): boolean {
	const resolved = nestDecorator(sourceCode, decorator);

	return resolved?.package === NEST_COMMON && resolved.name === "UseGuards" && resolved.arguments.length > 0;
}

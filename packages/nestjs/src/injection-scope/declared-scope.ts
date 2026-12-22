import type { ESTree, SourceCode } from "@oxlint/plugins";

import { commonDecorator } from "../nest-decorator";
import type { InjectionScope } from "./injection-scope";
import { scopeOfOptions } from "./scope-of-options";

/**
 * The injection scope a class declares through its own `@Injectable` or
 * `@Controller` of `@nestjs/common`, `@Injectable` first when it has both.
 * `null` when the class has neither. A scope the class gets from what it
 * injects, from a base class or from a provider definition is not read.
 */
export function declaredScope(sourceCode: SourceCode, node: ESTree.Class): InjectionScope | null {
	const decorator =
		commonDecorator(sourceCode, node.decorators, "Injectable") ??
		commonDecorator(sourceCode, node.decorators, "Controller");
	if (decorator === null) {
		return null;
	}

	return scopeOfOptions(sourceCode, decorator.arguments);
}

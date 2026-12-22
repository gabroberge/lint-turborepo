import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../../nest-decorator";
import { MANAGED_CLASS_DECORATORS } from "./managed-class-decorators";

export function isManagedDecorator(decorator: ESTree.Decorator, sourceCode: SourceCode): boolean {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved === null) {
		return false;
	}

	return MANAGED_CLASS_DECORATORS.get(resolved.package)?.has(resolved.name) === true;
}

import type { ESTree, SourceCode } from "@oxlint/plugins";

import { isManagedDecorator } from "./is-managed-decorator";

export function isManagedClass(node: ESTree.Class, sourceCode: SourceCode): boolean {
	return node.decorators.some((decorator) => isManagedDecorator(decorator, sourceCode));
}

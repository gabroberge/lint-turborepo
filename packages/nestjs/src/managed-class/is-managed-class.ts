import type { ESTree, SourceCode } from "@oxlint/plugins";

import { isManagedDecorator } from "./is-managed-decorator";

/**
 * Whether one of the class's decorators hands it to the Nest container:
 * `Controller`, `Injectable` or `Catch`, a gateway, a resolver, a CQRS handler
 * or a queue processor, each bound to a value import from its NestJS package.
 * A class registered as a provider without such a decorator, and a `Module`
 * class, are not managed.
 */
export function isManagedClass(node: ESTree.Class, sourceCode: SourceCode): boolean {
	return node.decorators.some((decorator) => isManagedDecorator(decorator, sourceCode));
}

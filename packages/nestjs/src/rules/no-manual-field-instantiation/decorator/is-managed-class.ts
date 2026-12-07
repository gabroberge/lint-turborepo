import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "../binding/binding";
import { isManagedDecorator } from "./is-managed-decorator";

export function isManagedClass(node: ESTree.Class, bindings: ReadonlyMap<string, Binding>): boolean {
	return node.decorators.some((decorator) => isManagedDecorator(decorator, bindings));
}

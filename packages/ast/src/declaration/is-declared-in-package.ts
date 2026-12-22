import type { Node } from "typescript";

/** Whether the node is written in a file of the installed package `packageName`, such as `@angular/core`. */
export function isDeclaredInPackage(node: Node, packageName: string): boolean {
	return node.getSourceFile().fileName.includes(`/node_modules/${packageName}/`);
}

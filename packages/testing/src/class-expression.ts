import type { ESTree } from "@oxlint/plugins";

/** A bare anonymous `ClassExpression` node without a superclass or decorators, with `members` in its body. */
export function classExpression(members: ESTree.ClassElement[] = []): ESTree.Class {
	return {
		body: { body: members, type: "ClassBody" },
		decorators: [],
		id: null,
		superClass: null,
		type: "ClassExpression"
	} as unknown as ESTree.Class;
}

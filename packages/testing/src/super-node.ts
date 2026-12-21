import type { ESTree } from "@oxlint/plugins";

/** A bare `Super` node, the `super` of `super.method()` or `super()`. */
export function superNode(): ESTree.Super {
	return { type: "Super" } as unknown as ESTree.Super;
}

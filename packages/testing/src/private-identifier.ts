import type { ESTree } from "@oxlint/plugins";

/** A bare `PrivateIdentifier` node: `#name`, with `name` written without the `#`. */
export function privateIdentifier(name: string): ESTree.PrivateIdentifier {
	return { name, type: "PrivateIdentifier" } as unknown as ESTree.PrivateIdentifier;
}

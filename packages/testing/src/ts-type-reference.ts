import type { ESTree } from "@oxlint/plugins";

import { identifier } from "./identifier";

/** A bare `TSTypeReference` node naming `name`, without type arguments. */
export function tsTypeReference(name: string): ESTree.TSTypeReference {
	return { type: "TSTypeReference", typeName: identifier(name) } as unknown as ESTree.TSTypeReference;
}

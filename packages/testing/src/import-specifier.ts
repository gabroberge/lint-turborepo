import type { ESTree } from "@oxlint/plugins";

import { identifier } from "./identifier";

/** A bare named `ImportSpecifier` node: a value import of `name` under the same local name, unless `overrides` says otherwise. */
export function importSpecifier(name: string, overrides: Partial<ESTree.ImportSpecifier> = {}): ESTree.ImportSpecifier {
	return {
		imported: identifier(name),
		importKind: "value",
		local: identifier(name),
		type: "ImportSpecifier",
		...overrides
	} as unknown as ESTree.ImportSpecifier;
}

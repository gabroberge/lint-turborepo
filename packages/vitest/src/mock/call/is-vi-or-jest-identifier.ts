import { identifierName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** The identifier `vi` or `jest`. A renamed import is not recognized. */
export function isViOrJestIdentifier(node: ESTree.Node): boolean {
	const name = identifierName(node);
	return name === "vi" || name === "jest";
}

import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function spread(name: string): ESTree.SpreadElement {
	return { argument: identifier(name), type: "SpreadElement" } as unknown as ESTree.SpreadElement;
}

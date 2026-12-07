import type { ESTree } from "@oxlint/plugins";

/** The name of a function expression followed by a space, or "" when it has none. */
export function functionName(source: string, callback: ESTree.Function): string {
	if (callback.id === null) {
		return "";
	}

	return `${source.slice(callback.id.range[0], callback.id.range[1])} `;
}

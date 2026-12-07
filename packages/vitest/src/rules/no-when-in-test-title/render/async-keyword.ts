import type { FunctionNode } from "@gabroberge/oxlint-estree";

/** `async ` for an async callback, so it stays async once moved. */
export function asyncKeyword(callback: FunctionNode): string {
	if (callback.async) {
		return "async ";
	}

	return "";
}

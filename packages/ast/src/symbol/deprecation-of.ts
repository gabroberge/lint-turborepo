import type { Symbol as TsSymbol } from "typescript";

import type { TypeScript } from "../typescript";

export interface Deprecation {
	/** What the `@deprecated` tag says, on one line, or `null` when it says nothing. */
	reason: string | null;
}

/**
 * The deprecation of what the symbol declares, or `null` when it is not
 * deprecated. As for TypeScript, a symbol with several declarations, such
 * as the overloads of a method, is deprecated when each of them is. The
 * reason is that of the first declaration.
 */
export function deprecationOf(ts: TypeScript, symbol: TsSymbol): Deprecation | null {
	const tags = (symbol.declarations ?? []).map((declaration) => ts.getJSDocDeprecatedTag(declaration));
	const [first] = tags;

	if (first === undefined || tags.includes(undefined)) {
		return null;
	}

	const reason = (ts.getTextOfJSDocComment(first.comment) ?? "").replaceAll(/\s+/gu, " ").trim();
	if (reason === "") {
		return { reason: null };
	}

	return { reason };
}

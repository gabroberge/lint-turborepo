import type { TokenIdentity } from "../model/token-identity";

/**
 * A key under which a token of a program can be indexed: two tokens have the
 * same key exactly when they are the same token. `null` for an unknown
 * token, and for a declaration read without its file, which no other file
 * can name.
 */
export function tokenKey(token: TokenIdentity): string | null {
	if (token.kind === "declaration") {
		return declarationKey(token.file, token.name, token.start);
	}

	if (token.kind === "import") {
		return JSON.stringify(["import", token.source, token.name]);
	}

	if (token.kind === "string") {
		return JSON.stringify(["string", token.value]);
	}

	return null;
}

function declarationKey(file: string | undefined, name: string, start: number): string | null {
	if (file === undefined) {
		return null;
	}

	return JSON.stringify(["declaration", file, start, name]);
}

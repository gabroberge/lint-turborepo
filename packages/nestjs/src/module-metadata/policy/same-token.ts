import type { TokenIdentity } from "../model/token-identity";

/**
 * Whether two tokens are certainly the same one. An `unknown` token is the
 * same as nothing, itself included. Identity comes from what a name is bound
 * to, never from its spelling: two declarations with the same name are two
 * tokens, and so are one name imported from two modules. A declaration read
 * from one file alone is never the same as one read from a program.
 */
export function sameToken(left: TokenIdentity, right: TokenIdentity): boolean {
	if (left.kind === "declaration" && right.kind === "declaration") {
		return left.file === right.file && left.start === right.start && left.name === right.name;
	}

	if (left.kind === "import" && right.kind === "import") {
		return left.source === right.source && left.name === right.name;
	}

	if (left.kind === "string" && right.kind === "string") {
		return left.value === right.value;
	}

	return false;
}

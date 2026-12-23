import type { ModuleEntry } from "../model/module-entry";
import type { Reading } from "../model/reading";
import type { TokenIdentity } from "../model/token-identity";

/**
 * The token of an entry written as a name, `X` or `forwardRef(() => X)`,
 * when `X` is certainly that token itself. In the reading of one file, that
 * is a class or a `Symbol(…)` constant of the file, or a string: an imported
 * name is unknown, since it may be bound to a provider object or to a
 * dynamic module. In the reading of a program, every name is certain. Any
 * other entry is unknown.
 */
export function namedToken(entry: ModuleEntry, reading: Reading): TokenIdentity {
	if (entry.kind !== "reference" && entry.kind !== "forward-reference") {
		return { kind: "unknown" };
	}

	if (reading === "file" && entry.token.kind === "import") {
		return { kind: "unknown" };
	}

	return entry.token;
}
